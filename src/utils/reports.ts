/**
 * Pure calculations for the home screen and the reports (no Supabase calls),
 * covered by unit tests.
 */
import { monthRange, shiftMonth, type MonthRef } from '@/utils/format';

/** The fields these helpers need. Transaction rows from the database fit here. */
export type ReportTransaction = {
  amount: number;
  date: string;
  type: 'income' | 'expense';
  category: { name: string } | null;
};

/**
 * MEI annual revenue limit (R$ 81.000 per calendar year, valid in 2026).
 * A change for the next years is being voted on: review this value when it
 * becomes law. MEIs opened during the year have a proportional limit
 * (R$ 6.750 per month), which the app does not know.
 */
export const MEI_ANNUAL_LIMIT = 81_000;

export type MonthSummary = {
  income: number;
  expense: number;
  balance: number;
  /** Expenses grouped by category, biggest first. */
  expensesByCategory: { name: string; total: number }[];
};

/** Totals of a list of transactions (usually one month). */
export function summarize(transactions: ReportTransaction[]): MonthSummary {
  let income = 0;
  let expense = 0;

  for (const t of transactions) {
    const amount = Number(t.amount);
    if (t.type === 'income') income += amount;
    else expense += amount;
  }

  return {
    income: roundMoney(income),
    expense: roundMoney(expense),
    balance: roundMoney(income - expense),
    expensesByCategory: categoryBreakdown(transactions, 'expense').map(({ name, total }) => ({
      name,
      total,
    })),
  };
}

/** Avoids results like 0.30000000000000004 when adding cents. */
function roundMoney(value: number) {
  return Math.round(value * 100) / 100;
}

/** `count` months ending at `last`, oldest first. */
export function lastMonths(last: MonthRef, count: number): MonthRef[] {
  return Array.from({ length: count }, (_, i) => shiftMonth(last, i - count + 1));
}

function isInMonth(date: string, month: MonthRef) {
  const { start, end } = monthRange(month);
  return date >= start && date <= end;
}

export type MonthTotals = { month: MonthRef; income: number; expense: number; balance: number };

/** Income, expense and balance of each month, in the same order as `months`. */
export function monthlyTotals(transactions: ReportTransaction[], months: MonthRef[]): MonthTotals[] {
  return months.map((month) => {
    const { income, expense, balance } = summarize(transactions.filter((t) => isInMonth(t.date, month)));
    return { month, income, expense, balance };
  });
}

export type CategoryShare = { name: string; total: number; /** 0 to 1 */ share: number };

/** Totals of one type grouped by category, biggest first, with each one's share. */
export function categoryBreakdown(
  transactions: ReportTransaction[],
  type: 'income' | 'expense',
  month?: MonthRef,
): CategoryShare[] {
  const totals = new Map<string, number>();
  let sum = 0;

  for (const t of transactions) {
    if (t.type !== type || (month && !isInMonth(t.date, month))) continue;
    const amount = Number(t.amount);
    const name = t.category?.name ?? 'Sem categoria';
    totals.set(name, (totals.get(name) ?? 0) + amount);
    sum += amount;
  }

  return [...totals.entries()]
    .map(([name, total]) => ({ name, total: roundMoney(total), share: sum > 0 ? total / sum : 0 }))
    .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name, 'pt-BR'));
}

export type RevenueStatus = 'ok' | 'attention' | 'over';

/** Revenue of the calendar year up to the end of `until`, compared with the MEI limit. */
export function yearRevenue(transactions: ReportTransaction[], until: MonthRef) {
  const start = `${until.year}-01-01`;
  const { end } = monthRange(until);
  const revenue = roundMoney(
    transactions
      .filter((t) => t.type === 'income' && t.date >= start && t.date <= end)
      .reduce((sum, t) => sum + Number(t.amount), 0),
  );
  const share = revenue / MEI_ANNUAL_LIMIT;
  const status: RevenueStatus = share > 1 ? 'over' : share >= 0.8 ? 'attention' : 'ok';
  return { revenue, limit: MEI_ANNUAL_LIMIT, share, remaining: roundMoney(MEI_ANNUAL_LIMIT - revenue), status };
}

const SHORT_MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

/** { year: 2026, month: 6 } -> "jul" */
export function shortMonth({ month }: MonthRef) {
  return SHORT_MONTHS[month];
}

const decimal = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });

/** Short amounts for small spaces: 950 -> "950", 1234 -> "1,2 mil", 2500000 -> "2,5 mi". */
export function compactAmount(value: number) {
  const abs = Math.abs(value);
  const sign = value < 0 ? '−' : '';
  // Thresholds slightly below 1.000 and 1.000.000 so rounding never shows "1.000 mil".
  if (abs >= 999_950) return `${sign}${decimal.format(abs / 1_000_000)} mi`;
  if (abs >= 999.5) return `${sign}${decimal.format(abs / 1_000)} mil`;
  return `${sign}${Math.round(abs)}`;
}

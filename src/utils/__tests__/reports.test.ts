import {
  categoryBreakdown,
  compactAmount,
  lastMonths,
  MEI_ANNUAL_LIMIT,
  monthlyTotals,
  shortMonth,
  summarize,
  yearRevenue,
  type ReportTransaction,
} from '@/utils/reports';

const tx = (
  type: 'income' | 'expense',
  amount: number,
  date: string,
  category: string | null = null,
): ReportTransaction => ({ type, amount, date, category: category ? { name: category } : null });

const transactions = [
  tx('income', 1000, '2026-11-10', 'Venda de produtos'),
  tx('expense', 300, '2026-11-05', 'Aluguel'),
  tx('income', 450.5, '2026-12-06', 'Venda de produtos'),
  tx('income', 120, '2026-12-05', 'Serviços'),
  tx('expense', 0.1, '2026-12-01', 'Taxas'),
  tx('expense', 0.2, '2026-12-01', 'Taxas'),
  tx('expense', 900, '2026-12-03', 'Aluguel'),
  tx('expense', 60, '2026-12-02'),
];

describe('summarize', () => {
  it('adds income and expenses and groups expenses by category', () => {
    const december = transactions.filter((t) => t.date.startsWith('2026-12'));
    expect(summarize(december)).toEqual({
      income: 570.5,
      expense: 960.3,
      balance: -389.8,
      expensesByCategory: [
        { name: 'Aluguel', total: 900 },
        { name: 'Sem categoria', total: 60 },
        { name: 'Taxas', total: 0.3 },
      ],
    });
  });

  it('accepts amounts that come as strings from the database', () => {
    const result = summarize([{ ...tx('income', 0, '2026-12-01'), amount: '10.5' as unknown as number }]);
    expect(result.income).toBe(10.5);
  });

  it('is zero for no transactions', () => {
    expect(summarize([])).toEqual({ income: 0, expense: 0, balance: 0, expensesByCategory: [] });
  });
});

describe('months', () => {
  it('lists the last months, oldest first, across years', () => {
    expect(lastMonths({ year: 2027, month: 1 }, 4)).toEqual([
      { year: 2026, month: 10 },
      { year: 2026, month: 11 },
      { year: 2027, month: 0 },
      { year: 2027, month: 1 },
    ]);
  });

  it('totals each month', () => {
    const totals = monthlyTotals(transactions, lastMonths({ year: 2026, month: 11 }, 3));
    expect(totals.map((t) => [shortMonth(t.month), t.income, t.expense, t.balance])).toEqual([
      ['out', 0, 0, 0],
      ['nov', 1000, 300, 700],
      ['dez', 570.5, 960.3, -389.8],
    ]);
  });
});

describe('categoryBreakdown', () => {
  it('gives each category share of the month', () => {
    const income = categoryBreakdown(transactions, 'income', { year: 2026, month: 11 });
    expect(income.map((c) => c.name)).toEqual(['Venda de produtos', 'Serviços']);
    expect(income[0].total).toBe(450.5);
    expect(income[0].share + income[1].share).toBeCloseTo(1);
  });

  it('covers every month when none is given', () => {
    expect(categoryBreakdown(transactions, 'income')[0]).toMatchObject({ name: 'Venda de produtos', total: 1450.5 });
  });

  it('is empty when there is nothing of that type', () => {
    expect(categoryBreakdown([], 'expense')).toEqual([]);
  });
});

describe('yearRevenue', () => {
  it('adds the income of the year up to the chosen month', () => {
    const result = yearRevenue(
      [...transactions, tx('income', 5000, '2025-12-31'), tx('income', 7000, '2027-01-01')],
      { year: 2026, month: 11 },
    );
    expect(result.revenue).toBe(1570.5);
    expect(result.limit).toBe(MEI_ANNUAL_LIMIT);
    expect(result.status).toBe('ok');
  });

  it('warns from 80% and when the limit is passed', () => {
    const until = { year: 2026, month: 11 };
    expect(yearRevenue([tx('income', 64800, '2026-06-01')], until).status).toBe('attention');
    expect(yearRevenue([tx('income', 81000, '2026-06-01')], until).status).toBe('attention');
    expect(yearRevenue([tx('income', 81000.01, '2026-06-01')], until)).toMatchObject({ status: 'over', remaining: -0.01 });
  });
});

describe('compactAmount', () => {
  it('shortens thousands and millions', () => {
    expect(compactAmount(950)).toBe('950');
    expect(compactAmount(1234)).toBe('1,2 mil');
    expect(compactAmount(999.6)).toBe('1 mil');
    expect(compactAmount(999_999)).toBe('1 mi');
    expect(compactAmount(2_500_000)).toBe('2,5 mi');
    expect(compactAmount(-1500)).toBe('−1,5 mil');
  });
});

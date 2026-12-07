const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

const MONTHS = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

/** 1234.5 -> "R$ 1.234,50" */
export function formatCurrency(value: number) {
  return currencyFormatter.format(value);
}

/** "1.234,50", "1234.50" or "1.000" -> number (NaN when empty or invalid) */
export function parseAmount(text: string) {
  const cleaned = text.replace(/[^\d,.-]/g, '');
  if (!cleaned) return NaN;

  let normalized = cleaned;
  if (cleaned.includes(',')) {
    // Brazilian format: "." separates thousands and "," the decimals.
    normalized = cleaned.replace(/\./g, '').replace(',', '.');
  } else if (/^-?\d{1,3}(\.\d{3})+$/.test(cleaned)) {
    // "1.000" or "12.345.678": dots as thousands separators, no decimals.
    normalized = cleaned.replace(/\./g, '');
  }
  return Number(normalized);
}

/** 1234.5 -> "1234,50" (to fill an input when editing) */
export function amountToInput(value: number) {
  return value.toFixed(2).replace('.', ',');
}

/** Date -> "2026-11-15" (format stored in the database, in local time) */
export function toISODate(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** "2026-11-15" -> "15/11/2026" */
export function isoToDisplayDate(iso: string) {
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

/** "15/11/2026" -> "2026-11-15" (null when invalid) */
export function displayDateToISO(text: string) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text.trim());
  if (!match) return null;
  const [, d, m, y] = match;
  const date = new Date(Number(y), Number(m) - 1, Number(d));
  // Rejects dates like 31/02/2026, which JS would roll over to March.
  if (date.getMonth() !== Number(m) - 1 || date.getDate() !== Number(d)) return null;
  return `${y}-${m}-${d}`;
}

/** A month in the calendar. `month` goes from 0 (January) to 11 (December). */
export type MonthRef = { year: number; month: number };

export function currentMonth(): MonthRef {
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() };
}

export function shiftMonth({ year, month }: MonthRef, delta: number): MonthRef {
  const date = new Date(year, month + delta, 1);
  return { year: date.getFullYear(), month: date.getMonth() };
}

/** First and last day of the month, as ISO dates, for filtering queries. */
export function monthRange({ year, month }: MonthRef) {
  return {
    start: toISODate(new Date(year, month, 1)),
    end: toISODate(new Date(year, month + 1, 0)),
  };
}

export function formatMonth({ year, month }: MonthRef) {
  return `${MONTHS[month]} ${year}`;
}

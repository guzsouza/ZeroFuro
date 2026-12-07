import {
  amountToInput,
  displayDateToISO,
  formatCurrency,
  formatMonth,
  isoToDisplayDate,
  monthRange,
  parseAmount,
  shiftMonth,
  toISODate,
} from '@/utils/format';

// Intl separates "R$" from the number with a non-breaking space.
const plain = (text: string) => text.replace(/ /g, ' ');

describe('formatCurrency', () => {
  it('formats in Brazilian reais', () => {
    expect(plain(formatCurrency(1234.5))).toBe('R$ 1.234,50');
    expect(plain(formatCurrency(0))).toBe('R$ 0,00');
  });

  it('keeps the minus sign', () => {
    expect(plain(formatCurrency(-10))).toBe('-R$ 10,00');
  });
});

describe('parseAmount', () => {
  it('reads the Brazilian format', () => {
    expect(parseAmount('1.234,50')).toBe(1234.5);
    expect(parseAmount('12,5')).toBe(12.5);
    expect(parseAmount('R$ 99,90')).toBe(99.9);
  });

  it('reads a dot as decimal point when it is not a thousands separator', () => {
    expect(parseAmount('12.50')).toBe(12.5);
    expect(parseAmount('0.5')).toBe(0.5);
  });

  it('reads "1.000" as one thousand', () => {
    expect(parseAmount('1.000')).toBe(1000);
    expect(parseAmount('12.345.678')).toBe(12345678);
  });

  it('returns NaN for empty or invalid text', () => {
    expect(parseAmount('')).toBeNaN();
    expect(parseAmount('abc')).toBeNaN();
    expect(parseAmount('1,2,3')).toBeNaN();
  });

  it('keeps negative numbers so the forms can reject them', () => {
    expect(parseAmount('-5')).toBe(-5);
  });
});

describe('amountToInput', () => {
  it('uses a comma and two decimals', () => {
    expect(amountToInput(1234.5)).toBe('1234,50');
    expect(amountToInput(3)).toBe('3,00');
  });
});

describe('dates', () => {
  it('converts between the database and display formats', () => {
    expect(isoToDisplayDate('2026-12-07')).toBe('07/12/2026');
    expect(displayDateToISO('07/12/2026')).toBe('2026-12-07');
    expect(displayDateToISO(' 01/01/2027 ')).toBe('2027-01-01');
  });

  it('rejects impossible or badly formatted dates', () => {
    expect(displayDateToISO('31/02/2026')).toBeNull();
    expect(displayDateToISO('7/12/2026')).toBeNull();
    expect(displayDateToISO('2026-12-07')).toBeNull();
  });

  it('accepts 29/02 only in leap years', () => {
    expect(displayDateToISO('29/02/2028')).toBe('2028-02-29');
    expect(displayDateToISO('29/02/2026')).toBeNull();
  });

  it('formats a Date in local time', () => {
    expect(toISODate(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
});

describe('months', () => {
  it('moves across years', () => {
    expect(shiftMonth({ year: 2026, month: 0 }, -1)).toEqual({ year: 2025, month: 11 });
    expect(shiftMonth({ year: 2026, month: 11 }, 1)).toEqual({ year: 2027, month: 0 });
  });

  it('gives the first and last day of the month', () => {
    expect(monthRange({ year: 2026, month: 1 })).toEqual({ start: '2026-02-01', end: '2026-02-28' });
    expect(monthRange({ year: 2028, month: 1 }).end).toBe('2028-02-29');
    expect(monthRange({ year: 2026, month: 11 })).toEqual({ start: '2026-12-01', end: '2026-12-31' });
  });

  it('names the month in Portuguese', () => {
    expect(formatMonth({ year: 2026, month: 2 })).toBe('Março 2026');
  });
});

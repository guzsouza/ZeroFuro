import { PLANS } from '@/constants/plans';
import { formatCurrency } from '@/utils/format';
import { amountWithoutSymbol, planPrice } from '@/utils/plans';

describe('planPrice', () => {
  const basic = { monthlyPrice: 19.9, yearlyPrice: 199 };

  it('charges the monthly price every month', () => {
    expect(planPrice(basic, 'monthly')).toEqual({ charged: 19.9, perMonth: 19.9, savings: 0 });
  });

  it('shows the yearly price per month and the savings', () => {
    expect(planPrice(basic, 'yearly')).toEqual({ charged: 199, perMonth: 16.58, savings: 39.8 });
  });

  it('is zero for the free plan', () => {
    expect(planPrice({ monthlyPrice: 0, yearlyPrice: 0 }, 'yearly')).toEqual({
      charged: 0,
      perMonth: 0,
      savings: 0,
    });
  });
});

describe('PLANS', () => {
  it('has unique ids and exactly one recommended plan', () => {
    expect(new Set(PLANS.map((p) => p.id)).size).toBe(PLANS.length);
    expect(PLANS.filter((p) => p.recommended)).toHaveLength(1);
  });

  it('makes the yearly billing cheaper than paying 12 months', () => {
    for (const plan of PLANS.filter((p) => p.monthlyPrice > 0)) {
      expect(plan.yearlyPrice).toBeLessThan(plan.monthlyPrice * 12);
    }
  });

  it('orders plans from cheapest to most complete', () => {
    const prices = PLANS.map((p) => p.monthlyPrice);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });
});

describe('amountWithoutSymbol', () => {
  it('removes the currency symbol and its space', () => {
    expect(amountWithoutSymbol(formatCurrency(19.9))).toBe('19,90');
    expect(amountWithoutSymbol(formatCurrency(1234.5))).toBe('1.234,50');
  });
});

/** Price calculations of the subscription plans (pure, covered by tests). */

export type PlanPrice = {
  /** What is charged per billing cycle. */
  charged: number;
  /** Price per month, to compare plans and cycles. */
  perMonth: number;
  /** How much the yearly billing saves compared with paying monthly. */
  savings: number;
};

function roundMoney(value: number) {
  return Math.round(value * 100) / 100;
}

export function planPrice(
  plan: { monthlyPrice: number; yearlyPrice: number },
  cycle: 'monthly' | 'yearly',
): PlanPrice {
  if (cycle === 'monthly') {
    return { charged: plan.monthlyPrice, perMonth: plan.monthlyPrice, savings: 0 };
  }
  return {
    charged: plan.yearlyPrice,
    perMonth: roundMoney(plan.yearlyPrice / 12),
    savings: Math.max(0, roundMoney(plan.monthlyPrice * 12 - plan.yearlyPrice)),
  };
}

/** "R$ 19,90" -> "19,90", to show the number big and "R$" small. */
export function amountWithoutSymbol(formatted: string) {
  return formatted.replace(/^R\$\s*/, '');
}

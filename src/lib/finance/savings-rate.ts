export type CashflowHealth = 'surplus_strong' | 'surplus_moderate' | 'breakeven' | 'deficit';

export interface MonthlyCashflowInput {
  incomeCents: number;
  expenseCents: number;
}

export interface SavingsRateSummary extends MonthlyCashflowInput {
  netSavingsCents: number;
  savingsRatePercent: number;
  burnRatioPercent: number;
  health: CashflowHealth;
}

function validateCents(value: number, field: string): void {
  if (typeof value !== 'number') {
    throw new TypeError(`${field} must be a number`);
  }
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new RangeError(`${field} must be a non-negative safe integer`);
  }
}

function percent(cents: number, incomeCents: number): number {
  // Scaling valid cent amounts can exceed MAX_SAFE_INTEGER. Round the magnitude
  // to basis points first, so exact ties round away from zero for either sign.
  const income = BigInt(incomeCents);
  const scaled = BigInt(Math.abs(cents)) * BigInt(10_000);
  const points = (scaled + income / BigInt(2)) / income;
  const signed = cents < 0 ? -points : points;
  return Number(`${signed}e-2`);
}

export function calculateMonthlySavingsRate(input: MonthlyCashflowInput): SavingsRateSummary {
  const { incomeCents, expenseCents } = input;
  validateCents(incomeCents, 'incomeCents');
  validateCents(expenseCents, 'expenseCents');

  const netSavingsCents = incomeCents - expenseCents;
  if (incomeCents === 0) {
    const deficit = expenseCents > 0;
    return {
      incomeCents, expenseCents, netSavingsCents,
      savingsRatePercent: deficit ? -100 : 0,
      burnRatioPercent: deficit ? 100 : 0,
      health: deficit ? 'deficit' : 'breakeven',
    };
  }

  const savingsRatePercent = percent(netSavingsCents, incomeCents);
  let health: CashflowHealth = 'breakeven';
  if (netSavingsCents < 0) health = 'deficit';
  else if (savingsRatePercent >= 20) health = 'surplus_strong';
  else if (savingsRatePercent > 0) health = 'surplus_moderate';

  return {
    incomeCents, expenseCents, netSavingsCents, savingsRatePercent,
    burnRatioPercent: percent(expenseCents, incomeCents),
    health,
  };
}

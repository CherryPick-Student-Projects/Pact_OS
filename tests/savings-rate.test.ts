import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { calculateMonthlySavingsRate } from '../src/lib/finance/savings-rate';

describe('calculateMonthlySavingsRate', () => {
  const max = Number.MAX_SAFE_INTEGER;
  for (const [incomeCents, expenseCents, savingsRatePercent, burnRatioPercent, health] of [
    [0, 0, 0, 0, 'breakeven'],
    [0, 1, -100, 100, 'deficit'],
    [100, 0, 100, 0, 'surplus_strong'],
    [100, 100, 0, 100, 'breakeven'],
    [100, 80, 20, 80, 'surplus_strong'],
    [10_000, 8_001, 19.99, 80.01, 'surplus_moderate'],
    [3, 2, 33.33, 66.67, 'surplus_strong'],
    [3, 7, -133.33, 233.33, 'deficit'],
    [20_000, 16_001, 20, 80.01, 'surplus_strong'],
    [20_000, 20_001, -0.01, 100.01, 'deficit'],
    [max, max - 1, 0, 100, 'breakeven'],
    [max - 1, max, 0, 100, 'deficit'],
    [max, 0, 100, 0, 'surplus_strong'],
  ] as const) {
    it(`returns ${health} for income ${incomeCents} and expenses ${expenseCents}`, () => {
      const input = Object.freeze({ incomeCents, expenseCents });
      assert.deepEqual(calculateMonthlySavingsRate(input), {
        incomeCents, expenseCents, netSavingsCents: incomeCents - expenseCents,
        savingsRatePercent, burnRatioPercent, health,
      });
    });
  }

  for (const field of ['incomeCents', 'expenseCents'] as const) {
    it(`rejects non-numeric ${field}`, () => {
      for (const value of ['100', null, undefined, false]) {
        const input = { incomeCents: 0, expenseCents: 0, [field]: value };
        assert.throws(() => calculateMonthlySavingsRate(input), TypeError);
      }
    });

    it(`rejects invalid cent amounts for ${field}`, () => {
      for (const value of [-1, 0.5, NaN, Infinity, -Infinity, max + 1]) {
        const input = { incomeCents: 0, expenseCents: 0, [field]: value };
        assert.throws(() => calculateMonthlySavingsRate(input), RangeError);
      }
    });
  }
});

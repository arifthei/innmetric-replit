import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateScenario, exampleScenario as defaults } from '../src/proposal/calculator.ts';

// Fixed fixture so these arithmetic checks do not move with the displayed defaults.
const exampleScenario = { ...defaults, hotels: 20, monthlyFee: 1000 };

test('allocates a share of both cleared fee streams, not invoiced service fees', () => {
  const result = calculateScenario({ ...exampleScenario, collection: 80, performanceReceipts: 1500 });
  assert.equal(result.payingHotels, 10);
  assert.equal(result.invoiced, 10000);
  assert.equal(result.serviceReceipts, 8000);
  assert.equal(result.collected, 9500);
  assert.equal(result.accrual, 950);
  assert.equal(result.retained + result.accrual, result.collected);
});

test('zero receipts never create accrual, but low receipts have no example threshold', () => {
  for (const patch of [{ collection: 0 }, { takeUp: 0 }, { hotels: 0 }]) {
    assert.equal(calculateScenario({ ...exampleScenario, ...patch }).accrual, 0);
  }
  assert.equal(calculateScenario({ ...exampleScenario, hotels: 2, collection: 1 }).accrual, 1);
  assert.equal(calculateScenario({ ...exampleScenario, collection: 0, performanceReceipts: 500 }).accrual, 50);
});

test('rounds hotel count down and keeps zero and full shares valid', () => {
  assert.equal(calculateScenario({ ...exampleScenario, hotels: 3, takeUp: 50 }).payingHotels, 1);
  assert.equal(calculateScenario({ ...exampleScenario, poolShare: 0 }).accrual, 0);
  const full = calculateScenario({ ...exampleScenario, poolShare: 100 });
  assert.equal(full.accrual, full.collected);
  assert.equal(full.retained, 0);
});

test('invalid and out-of-range inputs cannot create negative or excess cash', () => {
  for (const patch of [{ monthlyFee: -100 }, { hotels: NaN }, { collection: Infinity }, { poolShare: 500 }, { performanceReceipts: -50 }, { performanceReceipts: Infinity }]) {
    const result = calculateScenario({ ...exampleScenario, ...patch });
    assert.ok(Number.isFinite(result.accrual));
    assert.ok(result.accrual >= 0 && result.accrual <= result.collected);
  }
});

test('exact percentage boundaries do not round down a whole hotel', () => {
  const result = calculateScenario({ ...exampleScenario, hotels: 50, takeUp: 58 });
  assert.equal(result.payingHotels, 29);
  assert.equal(result.accrual, 2900);
});

test('half-fils ties round up and retained income conserves collected cash', () => {
  const result = calculateScenario({ ...exampleScenario, hotels: 1, takeUp: 100, monthlyFee: 10345.5, poolShare: 9 });
  assert.equal(result.accrual, 931.1);
  assert.equal(result.retained, 9414.4);
  assert.equal(Math.round((result.retained + result.accrual) * 100), 1034550);
});

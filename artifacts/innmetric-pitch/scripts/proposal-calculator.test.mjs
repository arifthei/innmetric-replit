import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateScenario, exampleScenario } from '../src/proposal/calculator.ts';

test('allocates only a share of collected subscription income after both thresholds', () => {
  const result = calculateScenario({ ...exampleScenario, collection: 80, minCollected: 8000 });
  assert.equal(result.payingHotels, 10);
  assert.equal(result.collected, 8000);
  assert.equal(result.pool, 800);
  assert.equal(result.retained + result.pool, result.collected);
});

test('either threshold blocks the pool; zero income never creates funding', () => {
  for (const patch of [{ minHotels: 11 }, { minCollected: 10001 }, { collection: 0 }, { takeUp: 0 }, { hotels: 0 }]) {
    assert.equal(calculateScenario({ ...exampleScenario, ...patch }).pool, 0);
  }
});

test('rounds hotel count down and keeps zero and full shares valid', () => {
  assert.equal(calculateScenario({ ...exampleScenario, hotels: 3, takeUp: 50 }).payingHotels, 1);
  assert.equal(calculateScenario({ ...exampleScenario, poolShare: 0 }).pool, 0);
  const full = calculateScenario({ ...exampleScenario, poolShare: 100 });
  assert.equal(full.pool, full.collected);
  assert.equal(full.retained, 0);
});

test('invalid and out-of-range inputs cannot create negative or excess cash', () => {
  for (const patch of [{ monthlyFee: -100 }, { hotels: NaN }, { collection: Infinity }, { poolShare: 500 }]) {
    const result = calculateScenario({ ...exampleScenario, ...patch });
    assert.ok(Number.isFinite(result.pool));
    assert.ok(result.pool >= 0 && result.pool <= result.collected);
  }
});

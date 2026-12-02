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

test('exact percentage boundaries do not exclude a qualifying hotel', () => {
  const result = calculateScenario({ ...exampleScenario, hotels: 50, takeUp: 58, minHotels: 29 });
  assert.equal(result.payingHotels, 29);
  assert.equal(result.thresholdMet, true);
  assert.equal(result.pool, 2900);
});

test('half-fils ties round up and retained income conserves collected cash', () => {
  const result = calculateScenario({ ...exampleScenario, hotels: 1, takeUp: 100, monthlyFee: 10345.5, poolShare: 9, minHotels: 0, minCollected: 0 });
  assert.equal(result.pool, 931.1);
  assert.equal(result.retained, 9414.4);
  assert.equal(Math.round((result.retained + result.pool) * 100), 1034550);
});

import assert from 'node:assert/strict';
import test from 'node:test';
import { allocateFund, calculateScenario, evidenceOptions, exampleScenario, subscriptionPrice, workedCases } from '../src/proposal/calculator.ts';

const expectedReceiptsAndAllocations = [
  [0, 0, 0, 0, 0],
  [304500, 0, 30450, 0, 30450],
  [0, 330000, 0, 165000, 165000],
  [304500, 330000, 30450, 165000, 195450],
  [304500, 0, 30450, 0, 30450],
  [304500, 50000, 30450, 25000, 55450],
];

for (const [index, { label, scenario }] of workedCases.entries()) {
  test(label, () => {
    const result = calculateScenario(scenario);
    assert.deepEqual([
      result.subscriptionClearedMinor,
      result.revOpsClearedMinor,
      result.subscriptionAllocationMinor,
      result.revOpsAllocationMinor,
      result.totalAllocationMinor,
    ], expectedReceiptsAndAllocations[index]);
    assert.equal(result.subscriptionFeeMinor, [1, 3, 4, 5].includes(index) ? 304500 : 0);
    assert.equal(result.revOpsFeeMinor, index >= 2 ? 330000 : 0);
  });
}

test('five unique hotels: two subscriptions, one of those two also subscribes to RevOps', () => {
  const hotels = [
    { ...exampleScenario, revOpsClearedMinor: 50000 },
    { ...exampleScenario, service: 'subscription' },
    ...Array.from({ length: 3 }, () => ({ ...exampleScenario, service: 'free' })),
  ].map(calculateScenario);
  assert.equal(hotels.length, 5);
  assert.equal(hotels.reduce((sum, hotel) => sum + hotel.subscriptionClearedMinor, 0), 609000);
  assert.equal(hotels.reduce((sum, hotel) => sum + hotel.revOpsClearedMinor, 0), 50000);
  assert.equal(hotels.reduce((sum, hotel) => sum + hotel.totalAllocationMinor, 0), 85900);
});

test('subscription prices at room-band boundaries', () => {
  for (const [rooms, expected] of [[1, 201600], [49, 201600], [50, 304500], [149, 304500], [150, 458700], [300, 458700], [301, 642300]]) {
    assert.equal(subscriptionPrice(rooms), expected);
  }
  for (const rooms of [0, -1, 49.5, NaN, Infinity]) assert.equal(subscriptionPrice(rooms), 0);
});

test('a negative gain is recorded and a missing gain is kept distinct; neither produces a fee', () => {
  for (const gainMinor of [-50000, null]) {
    const result = calculateScenario({ ...exampleScenario, gainMinor });
    assert.equal(result.gainMinor, gainMinor);
    assert.equal(result.revOpsFeeMinor, 0);
    assert.equal(result.revOpsClearedMinor, 0);
    assert.equal(result.revOpsAllocationMinor, 0);
  }
});

test('permission, timing and independent evidence each gate the RevOps fee, not the subscription', () => {
  for (const patch of [{ dataPermission: false }, { gainDuringFreePeriod: true }, { evidence: 'none' }, { evidence: 'pending' }]) {
    const result = calculateScenario({ ...exampleScenario, ...patch });
    assert.equal(result.revOpsFeeMinor, 0);
    assert.equal(result.revOpsAllocationMinor, 0);
    assert.equal(result.subscriptionAllocationMinor, 30450);
  }
  assert.match(evidenceOptions.none, /no evidence/i);
  assert.match(evidenceOptions.pending, /finance reconciled.*independent review pending/i);
});

test('zero collection leaves calculated fees intact; partial subscription collection uses the amount received', () => {
  const unpaid = calculateScenario({ ...exampleScenario, subscriptionClearedMinor: 0, revOpsClearedMinor: 0 });
  assert.equal(unpaid.subscriptionFeeMinor, 304500);
  assert.equal(unpaid.revOpsFeeMinor, 330000);
  assert.equal(unpaid.totalAllocationMinor, 0);
  const partial = calculateScenario({ ...exampleScenario, subscriptionClearedMinor: 100000, revOpsClearedMinor: 50000 });
  assert.equal(partial.totalAllocationMinor, 35000);
});

test('invalid and out-of-range receipts cannot create negative or excess allocations', () => {
  const result = calculateScenario({ ...exampleScenario, subscriptionClearedMinor: Infinity, revOpsClearedMinor: 990000 });
  assert.equal(result.subscriptionAllocationMinor, 0);
  assert.equal(result.revOpsAllocationMinor, 165000);
  assert.equal(allocateFund(-1, NaN).totalAllocationMinor, 0);
});

test('each allocation rounds half-fils ties up before adding the streams', () => {
  assert.deepEqual(allocateFund(5, 1), { subscriptionAllocationMinor: 1, revOpsAllocationMinor: 1, totalAllocationMinor: 2 });
});

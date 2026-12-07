import assert from 'node:assert/strict';
import test from 'node:test';
import { allocateFund, calculateScenario, evidenceOptions, exampleScenario, subscriptionPrice, workedCases } from '../src/proposal/calculator.ts';

const expectedReceiptsAndAllocations = [
  [0, 0, 0, 0, 0, 0, 0],
  [304500, 0, 0, 30450, 0, 0, 30450],
  [0, 152250, 177750, 0, 15225, 17775, 33000],
  [0, 152250, 0, 0, 15225, 0, 15225],
  [304500, 0, 330000, 30450, 0, 33000, 63450],
  [304500, 0, 0, 30450, 0, 0, 30450],
  [304500, 0, 50000, 30450, 0, 5000, 35450],
];

for (const [index, { label, scenario }] of workedCases.entries()) {
  test(label, () => {
    const result = calculateScenario(scenario);
    assert.deepEqual([
      result.subscriptionClearedMinor,
      result.onboardingClearedMinor,
      result.revOpsClearedMinor,
      result.subscriptionAllocationMinor,
      result.onboardingAllocationMinor,
      result.revOpsAllocationMinor,
      result.totalAllocationMinor,
    ], expectedReceiptsAndAllocations[index]);
    assert.equal(result.subscriptionFeeMinor, [1, 4, 5, 6].includes(index) ? 304500 : 0);
    assert.equal(result.onboardingFeeMinor, [2, 3].includes(index) ? 152250 : 0);
    assert.equal(result.revOpsFeeMinor, [2, 4, 5, 6].includes(index) ? 330000 : 0);
    assert.equal(result.onboardingCreditMinor, index === 2 ? 152250 : 0);
    assert.equal(result.revOpsBalanceMinor, index === 2 ? 177750 : result.revOpsFeeMinor);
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
  assert.equal(hotels.reduce((sum, hotel) => sum + hotel.totalAllocationMinor, 0), 65900);
});

test('subscription and onboarding prices at room-band boundaries', () => {
  for (const [rooms, expected] of [[1, 201600], [49, 201600], [50, 304500], [149, 304500], [150, 458700], [300, 458700], [301, 642300]]) {
    assert.equal(subscriptionPrice(rooms), expected);
    assert.equal(calculateScenario({ ...exampleScenario, rooms, service: 'revOps' }).onboardingFeeMinor, expected / 2);
  }
  for (const rooms of [0, -1, 49.5, NaN, Infinity]) assert.equal(subscriptionPrice(rooms), 0);
});

test('a negative gain is recorded and a missing gain is kept distinct; neither produces a fee', () => {
  for (const gainMinor of [-50000, null]) {
    const result = calculateScenario({ ...exampleScenario, monthlyGainsMinor: [gainMinor, 0, 0] });
    assert.equal(result.gainMinor, gainMinor);
    assert.equal(result.revOpsFeeMinor, 0);
    assert.equal(result.revOpsClearedMinor, 0);
    assert.equal(result.revOpsAllocationMinor, 0);
  }
});

test('permission, quarterly timing and evidence each gate the RevOps fee, not the subscription', () => {
  for (const patch of [{ dataPermission: false }, { gainDuringFreePeriod: true }, { quarterClosed: false }, { evidence: 'none' }, { evidence: 'indicative' }, { evidence: 'pending' }]) {
    const result = calculateScenario({ ...exampleScenario, ...patch });
    assert.equal(result.revOpsFeeMinor, 0);
    assert.equal(result.revOpsAllocationMinor, 0);
    assert.equal(result.subscriptionAllocationMinor, 30450);
  }
  assert.match(evidenceOptions.none, /unavailable/i);
  assert.match(evidenceOptions.indicative, /indicative/i);
  assert.match(evidenceOptions.pending, /finance signed.*required independent review pending/i);
  assert.equal(calculateScenario({ ...exampleScenario, evidence: 'evidenced' }).revOpsFeeMinor, 330000);
  assert.equal(calculateScenario({ ...exampleScenario, evidence: 'verified' }).revOpsFeeMinor, 330000);
});

test('zero collection leaves calculated fees intact; partial subscription collection uses the amount received', () => {
  const unpaid = calculateScenario({ ...exampleScenario, subscriptionClearedMinor: 0, revOpsClearedMinor: 0 });
  assert.equal(unpaid.subscriptionFeeMinor, 304500);
  assert.equal(unpaid.revOpsFeeMinor, 330000);
  assert.equal(unpaid.totalAllocationMinor, 0);
  const partial = calculateScenario({ ...exampleScenario, subscriptionClearedMinor: 100000, revOpsClearedMinor: 50000 });
  assert.equal(partial.totalAllocationMinor, 15000);
});

test('invalid and out-of-range receipts cannot create negative or excess allocations', () => {
  const result = calculateScenario({ ...exampleScenario, subscriptionClearedMinor: Infinity, revOpsClearedMinor: 990000 });
  assert.equal(result.subscriptionAllocationMinor, 0);
  assert.equal(result.revOpsAllocationMinor, 33000);
  assert.equal(allocateFund(-1, NaN, -1).totalAllocationMinor, 0);
});

test('each allocation rounds half-fils ties up before adding the streams', () => {
  assert.deepEqual(allocateFund(5, 5, 5), { subscriptionAllocationMinor: 1, onboardingAllocationMinor: 1, revOpsAllocationMinor: 1, totalAllocationMinor: 3 });
});

test('loss months offset gain months and later quarters only assess the cumulative difference', () => {
  const later = calculateScenario({ ...exampleScenario, monthlyGainsMinor: [2_000_000, -500_000, 0], priorGainMinor: 3_300_000, priorAssessedMinor: 330_000 });
  assert.equal(later.gainMinor, 1_500_000);
  assert.equal(later.cumulativeGainMinor, 4_800_000);
  assert.equal(later.revOpsFeeMinor, 150_000);
  const loss = calculateScenario({ ...exampleScenario, monthlyGainsMinor: [-4_000_000, 0, 0], priorGainMinor: 3_300_000, priorAssessedMinor: 330_000 });
  assert.equal(loss.cumulativeGainMinor, -700_000);
  assert.equal(loss.revOpsFeeMinor, 0);
  assert.equal(loss.revOpsOverassessmentMinor, 330_000);
});

test('only cleared onboarding offsets future fees and unused credit carries forward without counting as another receipt', () => {
  const first = calculateScenario({ ...exampleScenario, service: 'revOps', onboardingClearedMinor: 100_000, monthlyGainsMinor: [500_000, 0, 0] });
  assert.equal(first.onboardingCreditMinor, 50_000);
  assert.equal(first.revOpsClearedMinor, 0);
  assert.equal(first.totalAllocationMinor, 10_000);
  const later = calculateScenario({ ...exampleScenario, service: 'revOps', onboardingClearedMinor: 100_000, priorOnboardingCreditMinor: 50_000, priorAssessedMinor: 50_000, priorGainMinor: 500_000 });
  assert.equal(later.onboardingCreditMinor, 50_000);
  assert.equal(later.revOpsClearedMinor, 280_000);
  assert.equal(later.totalAllocationMinor, 38_000);
});

test('the detailed proposal worked payment, gain retained and subscription-only scale examples', () => {
  const both = calculateScenario(exampleScenario);
  assert.equal(both.subscriptionClearedMinor + both.revOpsClearedMinor, 634_500);
  assert.equal(both.gainMinor - both.revOpsFeeMinor, 2_970_000);
  assert.equal(both.totalAllocationMinor, 63_450);
  assert.equal(both.subscriptionAllocationMinor * 4 * 6, 730_800);
  assert.equal(both.subscriptionAllocationMinor * 34 * 12, 12_423_600);
});

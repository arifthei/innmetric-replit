export interface Scenario {
  hotels: number;
  monthlyFee: number;
  takeUp: number;
  collection: number;
  poolShare: number;
  minHotels: number;
  minCollected: number;
}

export const exampleScenario: Scenario = {
  hotels: 20, monthlyFee: 1000, takeUp: 50, collection: 100,
  poolShare: 10, minHotels: 10, minCollected: 10000,
};

export function calculateScenario(input: Scenario) {
  const finite = (value: number) => Number.isFinite(value) ? Math.max(0, value) : 0;
  const percent = (value: number) => Math.min(100, finite(value));
  // Multiply whole percentage points before division so 50 × 58% is exactly 29.
  const payingHotels = Math.floor(finite(input.hotels) * percent(input.takeUp) / 100);
  const invoicedMinor = payingHotels * Math.round(finite(input.monthlyFee) * 100);
  const collectedMinor = Math.round(invoicedMinor * percent(input.collection) / 100);
  const invoiced = invoicedMinor / 100;
  const collected = collectedMinor / 100;
  const thresholdMet = payingHotels >= finite(input.minHotels) && collected >= finite(input.minCollected);
  const poolMinor = thresholdMet ? Math.round(collectedMinor * percent(input.poolShare) / 100) : 0;
  return { payingHotels, invoiced, collected, thresholdMet, pool: poolMinor / 100, retained: (collectedMinor - poolMinor) / 100 };
}

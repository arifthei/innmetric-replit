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
  const percent = (value: number) => Math.min(100, finite(value)) / 100;
  const payingHotels = Math.floor(finite(input.hotels) * percent(input.takeUp));
  const invoiced = payingHotels * finite(input.monthlyFee);
  const collected = Math.round(invoiced * percent(input.collection) * 100) / 100;
  const thresholdMet = payingHotels >= finite(input.minHotels) && collected >= finite(input.minCollected);
  const pool = thresholdMet ? Math.round(collected * percent(input.poolShare) * 100) / 100 : 0;
  return { payingHotels, invoiced, collected, thresholdMet, pool, retained: collected - pool };
}

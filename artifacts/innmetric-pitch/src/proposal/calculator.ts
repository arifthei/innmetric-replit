export interface Scenario {
  hotels: number;
  monthlyFee: number;
  takeUp: number;
  collection: number;
  performanceReceipts: number;
  poolShare: number;
}

export const exampleScenario: Scenario = {
  hotels: 20, monthlyFee: 1000, takeUp: 50, collection: 100,
  performanceReceipts: 0, poolShare: 10,
};

export function calculateScenario(input: Scenario) {
  const finite = (value: number) => Number.isFinite(value) ? Math.max(0, value) : 0;
  const percent = (value: number) => Math.min(100, finite(value));
  // Multiply whole percentage points before division so 50 × 58% is exactly 29.
  const payingHotels = Math.floor(finite(input.hotels) * percent(input.takeUp) / 100);
  const invoicedMinor = payingHotels * Math.round(finite(input.monthlyFee) * 100);
  const serviceReceiptsMinor = Math.round(invoicedMinor * percent(input.collection) / 100);
  const performanceReceiptsMinor = Math.round(finite(input.performanceReceipts) * 100);
  const collectedMinor = serviceReceiptsMinor + performanceReceiptsMinor;
  const accrualMinor = Math.round(collectedMinor * percent(input.poolShare) / 100);
  return {
    payingHotels,
    invoiced: invoicedMinor / 100,
    serviceReceipts: serviceReceiptsMinor / 100,
    collected: collectedMinor / 100,
    accrual: accrualMinor / 100,
    retained: (collectedMinor - accrualMinor) / 100,
  };
}

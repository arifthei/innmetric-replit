export const savingsBasis = "room_nights";

export function compareSellingCosts(
  baselineSellingCostMinor: number,
  baselineUnits: number,
  postUnits: number,
  post: { sellingCostMinor: number; incrementalCostMinor: number },
) {
  const normalizedBaselineSellingCostMinor =
    baselineUnits > 0
      ? Math.round((baselineSellingCostMinor * postUnits) / baselineUnits)
      : null;
  return {
    normalizedBaselineSellingCostMinor,
    netSellingCostSavingsMinor:
      normalizedBaselineSellingCostMinor === null
        ? null
        : normalizedBaselineSellingCostMinor -
          post.sellingCostMinor -
          post.incrementalCostMinor,
  };
}

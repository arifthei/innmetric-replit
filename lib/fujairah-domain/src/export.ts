import { FujairahError } from "#src/contracts";
import type { createRuntime } from "#src/index";
import type { PilotState } from "#src/pilot";
import { savingsBasis } from "#src/selling-cost";
import type { WorksheetView } from "#src/worksheet";

type Projection = ReturnType<ReturnType<typeof createRuntime>["project"]>;
type PropertyView = Projection["properties"][number];

function worksheet(property: PropertyView) {
  return (property.extensions.measurement as WorksheetView | undefined) ?? null;
}

function propertyReport(property: PropertyView) {
  const findings = bookingFindings(property);
  return {
    propertyId: property.id,
    name: property.name,
    worksheet: worksheet(property),
    ...(findings === undefined ? {} : { findings }),
  };
}

function bookingFindings(property: PropertyView) {
  return (property.extensions.pilot as PilotState | undefined)?.findings;
}

function worksheetReview(property: PropertyView) {
  const current = worksheet(property);
  if (!current) return [];
  const { baseline, post } = current.measurement;
  const period = ({
    from,
    through,
    sourceRefs,
  }: typeof post | NonNullable<typeof baseline>) => ({
    from,
    through,
    sourceRefs,
  });
  return [
    {
      propertyId: property.id,
      worksheetRevision: current.worksheetRevision,
      baseline: baseline && period(baseline),
      post: period(post),
    },
  ];
}

function total(amounts: readonly number[]) {
  return amounts.length === 0
    ? null
    : amounts.reduce((sum, amount) => sum + amount, 0);
}

export function exportFujairah(
  view: Projection,
  {
    audience = "viewer",
    propertyId,
  }: { audience?: "viewer" | "public"; propertyId?: string } = {},
) {
  const header = {
    contractVersion: view.contractVersion,
    dataMode: view.dataMode,
    currency: "AED" as const,
  };
  if (audience === "public") {
    return { ...header, scope: "public" as const };
  }
  if (propertyId !== undefined) {
    const property = view.properties.find(({ id }) => id === propertyId);
    if (!property)
      throw new FujairahError(
        404,
        "property_not_found",
        "Demo property not found.",
      );
    return {
      ...header,
      scope: "property" as const,
      properties: [propertyReport(property)],
    };
  }
  if (view.viewer.role === "hotel") {
    return {
      ...header,
      scope: "property" as const,
      properties: view.properties.map(propertyReport),
    };
  }

  const worksheets = view.properties.flatMap(
    (property) => worksheet(property) ?? [],
  );
  const comparable = worksheets.filter(
    ({ measurement }) => measurement.comparison === "comparable",
  );
  const reconciled = worksheets.filter(({ status }) => status === "reconciled");
  const results = worksheets.map((worksheet) => worksheet.results);
  return {
    ...header,
    scope: "programme" as const,
    worksheetReviews: view.properties.flatMap(worksheetReview),
    bookingFindings: view.properties.flatMap((property) => {
      const findings = bookingFindings(property);
      return findings?.length ? [{ propertyId: property.id, findings }] : [];
    }),
    summary: {
      savingsBasis,
      measuredProperties: worksheets.length,
      reconciledProperties: reconciled.length,
      comparableProperties: comparable.length,
      indicativeProperties: comparable.filter(
        ({ measurement }) => measurement.evidenceStatus === "indicative",
      ).length,
      verifyOnlyProperties: worksheets.length - comparable.length,
      completeReconciledComparisons: results.filter(
        ({ completeReconciledComparison }) => completeReconciledComparison,
      ).length,
      claimEligibleProperties: worksheets.filter(
        ({ savingsClaimEligible }) => savingsClaimEligible,
      ).length,
      simulatedReviewConfirmedProperties: worksheets.filter(
        ({ simulatedReviewConfirmed }) => simulatedReviewConfirmed,
      ).length,
      independentlyVerifiedProperties: 0,
      netSellingCostSavingsMinor: total(
        results.flatMap(
          ({ reconciledSavingsMinor }) => reconciledSavingsMinor ?? [],
        ),
      ),
      roomRevenueNormalizedSavingsComparisonMinor: total(
        results.flatMap(
          ({ roomRevenueNormalizedSavingsComparisonMinor }) =>
            roomRevenueNormalizedSavingsComparisonMinor ?? [],
        ),
      ),
      claimEligibleSavingsMinor: total(
        results.flatMap(
          ({ claimEligibleSavingsMinor }) => claimEligibleSavingsMinor ?? [],
        ),
      ),
      simulatedReviewConfirmedSavingsMinor: total(
        results.flatMap(
          ({ simulatedReviewConfirmedSavingsMinor }) =>
            simulatedReviewConfirmedSavingsMinor ?? [],
        ),
      ),
      independentlyVerifiedSavingsMinor: null,
      roomRevenueChangeMinor: total(
        results.flatMap(
          ({ reconciledRoomRevenueChangeMinor }) =>
            reconciledRoomRevenueChangeMinor ?? [],
        ),
      ),
    },
    ...(view.programme.pool === undefined ? {} : { pool: view.programme.pool }),
  };
}

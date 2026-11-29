import { FujairahError } from "#src/contracts";
import type { createRuntime } from "#src/index";
import type { WorksheetView } from "#src/worksheet";

type Projection = ReturnType<ReturnType<typeof createRuntime>["project"]>;
type PropertyView = Projection["properties"][number];

function worksheet(property: PropertyView) {
  return (property.extensions.measurement as WorksheetView | undefined) ?? null;
}

function propertyReport(property: PropertyView) {
  return {
    propertyId: property.id,
    name: property.name,
    worksheet: worksheet(property),
  };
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
  const included = reconciled.filter(
    ({ measurement }) =>
      measurement.comparison === "comparable" &&
      measurement.evidenceStatus === "complete",
  );
  return {
    ...header,
    scope: "programme" as const,
    summary: {
      measuredProperties: worksheets.length,
      reconciledProperties: reconciled.length,
      comparableProperties: comparable.length,
      indicativeProperties: comparable.filter(
        ({ measurement }) => measurement.evidenceStatus === "indicative",
      ).length,
      verifyOnlyProperties: worksheets.length - comparable.length,
      completeReconciledComparisons: included.length,
      netSellingCostSavingsMinor: total(
        included.flatMap(
          ({ measurement }) => measurement.netSellingCostSavingsMinor ?? [],
        ),
      ),
      roomRevenueChangeMinor: total(
        included.flatMap(
          ({ measurement }) => measurement.roomRevenueChangeMinor ?? [],
        ),
      ),
    },
    ...(view.programme.pool === undefined ? {} : { pool: view.programme.pool }),
  };
}

import type { PilotState } from "#src/pilot";
import { appliedRepairRetestScopes } from "#src/findings";
import {
  choice,
  fields,
  FujairahError,
  type FujairahModule,
} from "#src/contracts";
import {
  createWorksheetActions,
  projectWorksheet,
  requireObservedPeriod,
} from "#src/worksheet";
import {
  postPeriodThrough,
  scenarios,
  type MeasurementScenario,
} from "#src/measurement-period";

export function measure(scenario: MeasurementScenario) {
  const baseline = {
    month: "2025-12",
    from: "2025-12-02",
    through: "2025-12-15",
    sourceRefs: ["demo-source-pms-dec-2025", "demo-source-commission-dec-2025"],
    occupancyBasisPoints: 6_400,
    directShareBasisPoints: 3_000,
    eligibleRoomNights: 80,
    sellingCostMinor: 400_000,
    roomRevenueMinor: 2_000_000,
  };

  const post = {
    from: "2026-12-02",
    through: postPeriodThrough(scenario),
    sourceRefs: ["demo-source-pms-dec-2026", "demo-source-cms-dec-2026"],
    occupancyBasisPoints: 6_800,
    directShareBasisPoints: 3_800,
    eligibleRoomNights: 100,
    sellingCostMinor: 360_000,
    incrementalCostMinor: 40_000,
    roomRevenueMinor: 2_250_000,
    reconciledRevenueMinor: 2_025_000,
  };

  const historical = scenario === "verify_only" ? null : baseline;
  const indicative = scenario === "indicative";
  const observed = indicative
    ? {
        ...post,
        eligibleRoomNights: 20,
        sellingCostMinor: 115_000,
        incrementalCostMinor: 10_000,
        roomRevenueMinor: 400_000,
        reconciledRevenueMinor: 340_000,
      }
    : post;
  const matched =
    historical && indicative
      ? {
          ...historical,
          through: "2025-12-05",
          eligibleRoomNights: 20,
          sellingCostMinor: 100_000,
          roomRevenueMinor: 400_000,
        }
      : historical;
  const normalizedBaselineSellingCostMinor = matched
    ? Math.round(
        (matched.sellingCostMinor * observed.eligibleRoomNights) /
          matched.eligibleRoomNights,
      )
    : null;
  const revenueCoverageBasisPoints =
    observed.roomRevenueMinor === 0
      ? null
      : Math.floor(
          (observed.reconciledRevenueMinor * 10_000) /
            observed.roomRevenueMinor,
        );
  return {
    scenario,
    comparison: historical ? ("comparable" as const) : ("verify_only" as const),
    evidenceStatus: indicative
      ? ("indicative" as const)
      : ("complete" as const),
    currency: "AED" as const,
    baseline: matched,
    post: observed,
    exclusions: ["cancelled_stays", "non_room_revenue"],
    confounders: ["seasonality", "rate_changes", "promotions"],
    sellingCostIncludesCommission: true,
    normalizedBaselineSellingCostMinor,
    netSellingCostSavingsMinor:
      normalizedBaselineSellingCostMinor === null
        ? null
        : normalizedBaselineSellingCostMinor -
          observed.sellingCostMinor -
          observed.incrementalCostMinor,
    roomRevenueChangeMinor: matched
      ? observed.roomRevenueMinor - matched.roomRevenueMinor
      : null,
    revenueCoverageBasisPoints,
    meetsCoverageTarget:
      revenueCoverageBasisPoints !== null &&
      revenueCoverageBasisPoints >= 9_000,
  };
}

export type Measurement = ReturnType<typeof measure>;

export function createMeasurementModule({
  independentReviewEnabled = false,
}: { independentReviewEnabled?: boolean } = {}): FujairahModule {
  return {
    id: "measurement",
    scope: "property",
    actions: {
      "measurement.record"(raw) {
        const { scenario } = fields(raw, ["scenario"]);
        const payload = { scenario: choice(scenario, scenarios) };
        return {
          payload,
          apply({ actor, property, version, at, extensionData }) {
            if (actor.role !== "operator") {
              throw new FujairahError(
                403,
                "forbidden",
                "Only InnMetric can prepare the worksheet.",
              );
            }
            if (property.track !== "service") {
              throw new FujairahError(
                409,
                "service_track_required",
                "This action requires the service track.",
              );
            }
            const pilot = extensionData("pilot") as PilotState | null;
            if (pilot?.participation && !property.introduction.supportRef) {
              throw new FujairahError(
                409,
                "introduction_required",
                "Record the Department introduction before preparing a worksheet.",
              );
            }
            if (!pilot?.participation) {
              throw new FujairahError(
                409,
                "pilot_required",
                "Sign pilot terms before preparing a worksheet.",
              );
            }
            const currentScopes = appliedRepairRetestScopes(pilot.findings);
            const postOnlyCloseout =
              payload.scenario === "verify_only" &&
              at >= pilot.participation.endsAt;
            if (!currentScopes.length && !postOnlyCloseout) {
              throw new FujairahError(
                409,
                "retest_required",
                "Record a retest of a currently applied repair, or use post-only verification after the pilot ends.",
              );
            }
            const measurement = measure(payload.scenario);
            requireObservedPeriod(measurement, at);
            return {
              data: {
                measurement,
                worksheetRevision: version,
                repairScopeVersions: postOnlyCloseout ? [] : currentScopes,
                decisions: {},
                independentReview: null,
              },
              reason:
                "Synthetic measurement recorded. The current worksheet needs new sign-offs.",
              evidenceRefs: [
                ...(measurement.baseline?.sourceRefs ?? []),
                ...measurement.post.sourceRefs,
              ],
            };
          },
        };
      },
      ...createWorksheetActions(independentReviewEnabled),
    },
    project({ property, data, extensionData, auditEvent }) {
      return property.track === "service"
        ? projectWorksheet(
            data,
            (extensionData("pilot") as PilotState | null)?.findings ?? [],
            auditEvent,
            independentReviewEnabled,
          )
        : undefined;
    },
  };
}

export const measurementModule = createMeasurementModule();

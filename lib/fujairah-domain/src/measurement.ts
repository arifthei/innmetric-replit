import type { PilotState } from "#src/pilot";
import { retestedRepairs } from "#src/findings";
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
  afterDays,
  fullDaysBetween,
  measurementWindow,
  scenarios,
  type MeasurementScenario,
} from "#src/measurement-period";
import { compareSellingCosts } from "#src/selling-cost";

function sourceRefs(
  { from, through }: { from: string; through: string },
  ...systems: ("pms" | "commission" | "cms")[]
) {
  return systems.map((system) => `demo-source-${system}-${from}-to-${through}`);
}

export function measure(
  scenario: MeasurementScenario,
  window = measurementWindow(scenario, [
    { appliedAt: "2026-11-17T09:00:00.000Z" },
  ])!,
) {
  const previousYear = new Date(window.startsAt);
  previousYear.setUTCFullYear(previousYear.getUTCFullYear() - 1);
  const baselineFrom = previousYear.toISOString();
  const baselinePeriod = {
    from: baselineFrom.slice(0, 10),
    through: afterDays(
      baselineFrom,
      fullDaysBetween(window.startsAt, window.endsAt),
    ).slice(0, 10),
  };
  const baseline = {
    month: baselineFrom.slice(0, 7),
    ...baselinePeriod,
    sourceRefs: sourceRefs(baselinePeriod, "pms", "commission"),
    occupancyBasisPoints: 6_400,
    directShareBasisPoints: 3_000,
    eligibleRoomNights: 80,
    sellingCostMinor: 400_000,
    roomRevenueMinor: 2_000_000,
  };

  const postPeriod = {
    from: window.startsAt.slice(0, 10),
    through: window.endsAt.slice(0, 10),
  };
  const post = {
    ...postPeriod,
    sourceRefs: sourceRefs(postPeriod, "pms", "cms"),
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
          eligibleRoomNights: 20,
          sellingCostMinor: 100_000,
          roomRevenueMinor: 400_000,
        }
      : historical;
  const roomNightSavings = matched
    ? compareSellingCosts(
        matched.sellingCostMinor,
        matched.eligibleRoomNights,
        observed.eligibleRoomNights,
        observed,
      )
    : {
        normalizedBaselineSellingCostMinor: null,
        netSellingCostSavingsMinor: null,
      };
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
    observationEndsAt: window.endsAt,
    baseline: matched,
    post: observed,
    exclusions: ["cancelled_stays", "non_room_revenue"],
    confounders: ["seasonality", "rate_changes", "promotions"],
    sellingCostIncludesCommission: true,
    ...roomNightSavings,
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
            const repairs = retestedRepairs(pilot.findings);
            const postOnlyCloseout =
              payload.scenario === "verify_only" &&
              at >= pilot.participation.endsAt;
            const window = measurementWindow(
              payload.scenario,
              repairs,
              pilot.participation.signedAt,
            );
            if (!window || (!repairs.length && !postOnlyCloseout)) {
              throw new FujairahError(
                409,
                "retest_required",
                "Record a retest of a currently applied repair, or use post-only verification after the pilot ends.",
              );
            }
            const measurement = measure(payload.scenario, window);
            requireObservedPeriod(measurement, at);
            return {
              data: {
                measurement,
                worksheetRevision: version,
                repairScopeVersions: postOnlyCloseout
                  ? []
                  : repairs.map(({ scopeVersion }) => scopeVersion),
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

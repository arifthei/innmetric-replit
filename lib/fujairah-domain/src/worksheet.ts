import {
  choice,
  fields,
  FujairahError,
  type DomainContext,
  type JsonValue,
  type Property,
  type Role,
} from "#src/contracts";
import { hasPassedRepairAfter, type Finding } from "#src/findings";
import type { Measurement } from "#src/measurement";
import {
  comparableDays,
  fullDaysBetween,
  postPeriodIsAvailable,
} from "#src/measurement-period";
import { requireParticipation, type PilotState } from "#src/pilot";
import { compareSellingCosts, savingsBasis } from "#src/selling-cost";

const parties = ["operator", "hotel", "department"] as const;
const exceptions = [
  "source_mismatch",
  "scope_mismatch",
  "insufficient_evidence",
] as const;

type Decision = {
  readonly actorId: string;
  readonly at: string;
} & (
  | { readonly status: "signed" }
  | {
      readonly status: "exception";
      readonly exception: (typeof exceptions)[number];
    }
);
type Worksheet = {
  readonly worksheetRevision: number;
  readonly measurement: Measurement;
  readonly repairScopeVersions?: readonly number[];
  readonly decisions: Readonly<Partial<Record<Role, Decision>>>;
  readonly independentReview: {
    readonly recordedBy: string;
    readonly at: string;
    readonly result: "reviewed" | "issues_found";
    readonly evidence?: ReturnType<typeof reviewEvidence>;
  } | null;
};

function reviewEvidence(worksheet: Worksheet) {
  const { baseline, post } = worksheet.measurement;
  return {
    worksheetRevision: worksheet.worksheetRevision,
    repairScopeVersions: worksheet.repairScopeVersions ?? [],
    baselineSourceRefs: baseline?.sourceRefs ?? [],
    postSourceRefs: post.sourceRefs,
  };
}

function revision(raw: unknown) {
  if (typeof raw !== "number" || !Number.isSafeInteger(raw) || raw < 1) {
    throw new FujairahError(
      400,
      "invalid_payload",
      "Provide a valid worksheet revision.",
    );
  }
  return raw;
}

function hasInvalidatedEvidence(
  { worksheetRevision, repairScopeVersions }: Worksheet,
  findings: readonly Finding[],
  auditEvent: DomainContext<Readonly<Property>>["auditEvent"],
) {
  if (hasPassedRepairAfter(findings, worksheetRevision)) return true;
  const recorded = repairScopeVersions
    ? undefined
    : auditEvent(worksheetRevision);
  const preparedAt =
    recorded?.action === "measurement.record" ? recorded.at : null;
  return findings.some(({ proposals }) =>
    proposals.some(({ scopeVersion, rolledBackAt }) => {
      if (!rolledBackAt) return false;
      return repairScopeVersions
        ? repairScopeVersions.includes(scopeVersion)
        : preparedAt !== null && rolledBackAt > preparedAt;
    }),
  );
}

function current(
  {
    data,
    property,
    extensionData,
    auditEvent,
  }: DomainContext<Readonly<Property>>,
  expected: number,
): Worksheet {
  if (property.track !== "service") {
    throw new FujairahError(
      409,
      "service_track_required",
      "This action requires the service track.",
    );
  }
  const worksheet = data as Worksheet | null;
  if (!worksheet || worksheet.worksheetRevision !== expected) {
    throw new FujairahError(
      409,
      "worksheet_changed",
      "Review the current worksheet before responding.",
    );
  }
  if (!property.introduction.supportRef) {
    throw new FujairahError(
      409,
      "introduction_required",
      "Record the Department introduction before reviewing a worksheet.",
    );
  }
  const pilot = extensionData("pilot") as PilotState | null;
  requireParticipation(pilot?.participation ?? null);
  if (hasInvalidatedEvidence(worksheet, pilot?.findings ?? [], auditEvent)) {
    throw new FujairahError(
      409,
      "worksheet_repair_invalidated",
      "Repair evidence is no longer valid. Prepare a replacement worksheet.",
    );
  }
  return worksheet;
}

export function requireObservedPeriod(measurement: Measurement, at: string) {
  const endsAt = measurement.observationEndsAt ?? measurement.post.through;
  if (!postPeriodIsAvailable(endsAt, at)) {
    throw new FujairahError(
      409,
      "post_period_not_ready",
      `Post-period evidence is available from ${endsAt} on the demo clock.`,
    );
  }
}

export function createWorksheetActions(independentReviewEnabled: boolean) {
  return {
    "worksheet.sign"(raw: unknown) {
      const payload = {
        worksheetRevision: revision(
          fields(raw, ["worksheetRevision"]).worksheetRevision,
        ),
      };
      return {
        payload,
        apply(context: DomainContext<Readonly<Property>>) {
          const worksheet = current(context, payload.worksheetRevision);
          const { actor, at } = context;
          requireObservedPeriod(worksheet.measurement, at);
          const decision = { actorId: actor.id, at, status: "signed" } as const;
          return {
            data: {
              ...worksheet,
              decisions: { ...worksheet.decisions, [actor.role]: decision },
            },
            reason: "Party signed the current worksheet.",
          };
        },
      };
    },
    "worksheet.record_exception"(raw: unknown) {
      const input = fields(raw, ["worksheetRevision", "exception"]);
      const payload = {
        worksheetRevision: revision(input.worksheetRevision),
        exception: choice(input.exception, exceptions),
      };
      return {
        payload,
        apply(context: DomainContext<Readonly<Property>>) {
          const worksheet = current(context, payload.worksheetRevision);
          const { actor, at } = context;
          const decision = {
            actorId: actor.id,
            at,
            status: "exception",
            exception: payload.exception,
          } as const;
          return {
            data: {
              ...worksheet,
              decisions: { ...worksheet.decisions, [actor.role]: decision },
            },
            reason: "Party recorded a reconciliation exception.",
          };
        },
      };
    },
    "worksheet.record_independent_review"(raw: unknown) {
      const input = fields(raw, ["worksheetRevision", "result"]);
      const payload = {
        worksheetRevision: revision(input.worksheetRevision),
        result: choice(input.result, ["reviewed", "issues_found"] as const),
      };
      return {
        payload,
        apply(context: DomainContext<Readonly<Property>>) {
          const worksheet = current(context, payload.worksheetRevision);
          const { actor, at } = context;
          if (actor.role !== "department") {
            throw new FujairahError(
              403,
              "forbidden",
              "Only the Department can record the independent review.",
            );
          }
          if (!independentReviewEnabled) {
            throw new FujairahError(
              409,
              "independent_review_disabled",
              "Independent review is not enabled.",
            );
          }
          requireObservedPeriod(worksheet.measurement, at);
          return {
            data: {
              ...worksheet,
              independentReview: {
                recordedBy: actor.id,
                at,
                result: payload.result,
                evidence: reviewEvidence(worksheet),
              },
            },
            reason:
              "Department recorded a synthetic independent review result.",
          };
        },
      };
    },
  };
}

export function projectWorksheet(
  data: JsonValue,
  findings: readonly Finding[],
  auditEvent: DomainContext<Readonly<Property>>["auditEvent"],
  independentReviewEnabled: boolean,
) {
  const worksheet = data as Worksheet | null;
  if (!worksheet) return undefined;
  const allSigned = parties.every(
    (party) => worksheet.decisions[party]?.status === "signed",
  );
  const hasException = parties.some(
    (party) => worksheet.decisions[party]?.status === "exception",
  );
  const { measurement } = worksheet;
  const invalidated = hasInvalidatedEvidence(worksheet, findings, auditEvent);
  const completeComparison =
    measurement.comparison === "comparable" &&
    measurement.evidenceStatus === "complete" &&
    measurement.baseline !== null &&
    fullDaysBetween(measurement.baseline.from, measurement.baseline.through) >=
      comparableDays &&
    fullDaysBetween(measurement.post.from, measurement.post.through) >=
      comparableDays;
  const status = invalidated
    ? ("evidence_invalidated" as const)
    : allSigned
      ? ("reconciled" as const)
      : hasException
        ? ("exception" as const)
        : ("awaiting_signoff" as const);
  const completeReconciledComparison =
    status === "reconciled" && completeComparison;
  const reconciledSavingsMinor = completeReconciledComparison
    ? measurement.netSellingCostSavingsMinor
    : null;
  const savingsClaimEligible =
    measurement.meetsCoverageTarget && (reconciledSavingsMinor ?? 0) > 0;
  const simulatedReviewConfirmed =
    independentReviewEnabled &&
    savingsClaimEligible &&
    worksheet.independentReview?.result === "reviewed" &&
    JSON.stringify(worksheet.independentReview.evidence) ===
      JSON.stringify(reviewEvidence(worksheet));
  return {
    ...worksheet,
    measurement: {
      ...measurement,
      evidenceStatus:
        measurement.comparison === "comparable" && !completeComparison
          ? ("indicative" as const)
          : measurement.evidenceStatus,
    },
    status,
    independentReviewEnabled,
    savingsClaimEligible,
    simulatedReviewConfirmed,
    independentlyVerified: false as const,
    results: {
      savingsBasis,
      completeReconciledComparison,
      reconciledSavingsMinor,
      roomRevenueNormalizedSavingsComparisonMinor:
        completeReconciledComparison && measurement.baseline
          ? compareSellingCosts(
              measurement.baseline.sellingCostMinor,
              measurement.baseline.roomRevenueMinor,
              measurement.post.roomRevenueMinor,
              measurement.post,
            ).netSellingCostSavingsMinor
          : null,
      reconciledRoomRevenueChangeMinor: completeReconciledComparison
        ? measurement.roomRevenueChangeMinor
        : null,
      claimEligibleSavingsMinor: savingsClaimEligible
        ? reconciledSavingsMinor
        : null,
      simulatedReviewConfirmedSavingsMinor: simulatedReviewConfirmed
        ? reconciledSavingsMinor
        : null,
      independentlyVerifiedSavingsMinor: null,
    },
  };
}

export type WorksheetView = NonNullable<ReturnType<typeof projectWorksheet>>;

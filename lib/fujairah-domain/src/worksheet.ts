import {
  choice,
  fields,
  FujairahError,
  type DomainContext,
  type JsonValue,
  type Property,
  type Role,
} from "#src/contracts";
import { appliedRepairRetestScopes, type Finding } from "#src/findings";
import type { Measurement } from "#src/measurement";
import { postPeriodIsAvailable } from "#src/measurement-period";
import { requireParticipation, type PilotState } from "#src/pilot";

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
  } | null;
};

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
  { measurement, worksheetRevision, repairScopeVersions }: Worksheet,
  findings: readonly Finding[],
) {
  if (measurement.comparison !== "comparable") return false;
  if (repairScopeVersions) {
    const currentScopes = appliedRepairRetestScopes(findings);
    return repairScopeVersions.some((scope) => !currentScopes.includes(scope));
  }
  // Older comparisons did not record their scopes. Do not certify potentially rolled-back evidence.
  return findings.some(({ proposals }) =>
    proposals.some(
      ({ rolledBackAt, retests }) =>
        rolledBackAt &&
        retests.some(
          ({ evidenceRef }) =>
            Number(evidenceRef.slice("demo-evidence-".length)) <
            worksheetRevision,
        ),
    ),
  );
}

function current(
  { data, property, extensionData }: DomainContext<Readonly<Property>>,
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
  if (hasInvalidatedEvidence(worksheet, pilot?.findings ?? [])) {
    throw new FujairahError(
      409,
      "worksheet_repair_invalidated",
      "Repair evidence is no longer valid. Prepare a replacement worksheet.",
    );
  }
  return worksheet;
}

export function requireObservedPeriod(measurement: Measurement, at: string) {
  if (!postPeriodIsAvailable(measurement.post.through, at)) {
    throw new FujairahError(
      409,
      "post_period_not_ready",
      `Post-period evidence is available from ${measurement.post.through} on the demo clock.`,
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
          return {
            data: {
              ...worksheet,
              independentReview: {
                recordedBy: actor.id,
                at,
                result: payload.result,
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
  const invalidated = hasInvalidatedEvidence(worksheet, findings);
  return {
    ...worksheet,
    status: invalidated
      ? ("evidence_invalidated" as const)
      : allSigned
        ? ("reconciled" as const)
        : hasException
          ? ("exception" as const)
          : ("awaiting_signoff" as const),
    independentReviewEnabled,
    savingsClaimEligible:
      !invalidated &&
      allSigned &&
      measurement.comparison === "comparable" &&
      measurement.evidenceStatus === "complete" &&
      measurement.meetsCoverageTarget &&
      (measurement.netSellingCostSavingsMinor ?? 0) > 0,
  };
}

export type WorksheetView = NonNullable<ReturnType<typeof projectWorksheet>>;

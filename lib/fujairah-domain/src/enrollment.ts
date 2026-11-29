import {
  choice,
  fields,
  FujairahError,
  type Actor,
  type DocumentAdapter,
  type Property,
  type Role,
} from "#src/contracts";

const participants = [
  "owner",
  "general_manager",
  "commercial_director",
  "department_liaison",
  "innmetric_operator",
] as const;
const seniorRoles = [
  "owner",
  "general_manager",
  "commercial_director",
] as const;
const topics = ["booking", "distribution", "collaboration"] as const;
const learnings = [
  "process_exchange",
  "distribution_practice",
  "service_gap",
] as const;
const followUps = ["share_summary", "discuss_service", "none"] as const;
const outcomes = [
  "service_interest",
  "knowledge_exchange",
  "declined_service",
] as const;

function choices<T extends string>(
  value: unknown,
  allowed: readonly T[],
  allowEmpty = false,
): T[] {
  if (
    !Array.isArray(value) ||
    (!allowEmpty && value.length === 0) ||
    value.length > allowed.length
  ) {
    throw new FujairahError(400, "invalid_payload", "Choose supported values.");
  }
  const parsed = value.map((item) => choice(item, allowed));
  if (new Set(parsed).size !== parsed.length) {
    throw new FujairahError(400, "invalid_payload", "Choose each value once.");
  }
  return parsed;
}

function requireRole(actor: Actor, role: Role) {
  if (actor.role !== role) {
    throw new FujairahError(
      403,
      "forbidden",
      "The selected role cannot take this action.",
    );
  }
}

function requireStatus(
  property: Property,
  ...expected: Property["introduction"]["status"][]
) {
  if (!expected.includes(property.introduction.status)) {
    throw new FujairahError(
      409,
      "invalid_transition",
      "Complete the previous introduction step first.",
    );
  }
}

export const enrollmentActions = {
  "enrollment.select_track"(raw: unknown) {
    const payload = {
      track: choice(fields(raw, ["track"]).track, [
        "service",
        "meeting",
      ] as const),
    };
    return {
      payload,
      apply(property: Property, actor: Actor) {
        requireRole(actor, "operator");
        requireStatus(
          property,
          "not_requested",
          "requested",
          "introduced",
          "scheduled",
        );
        return {
          property: { ...property, track: payload.track },
          reason:
            property.track && property.track !== payload.track
              ? `Participation track corrected from ${property.track} to ${payload.track}.`
              : "Participation track set.",
        };
      },
    };
  },
  "enrollment.promote_service"(raw: unknown) {
    fields(raw, []);
    return {
      payload: {},
      apply(property: Property, actor: Actor) {
        requireRole(actor, "department");
        if (
          property.track !== "meeting" ||
          property.introduction.status !== "held" ||
          property.introduction.outcome !== "service_interest"
        ) {
          throw new FujairahError(
            409,
            "service_interest_required",
            "Record a meeting with service interest before confirming the service track.",
          );
        }
        return {
          property: { ...property, track: "service" as const },
          reason: "Department confirmed the service track after the meeting.",
        };
      },
    };
  },
  "introduction.request"(raw: unknown) {
    fields(raw, []);
    return {
      payload: {},
      apply(property: Property, actor: Actor) {
        requireRole(actor, "operator");
        requireStatus(property, "not_requested");
        if (!property.track) {
          throw new FujairahError(
            409,
            "track_required",
            "Select a participation track first.",
          );
        }
        return {
          property: {
            ...property,
            introduction: { status: "requested" as const },
          },
          reason: "Department introduction requested.",
        };
      },
    };
  },
  "introduction.record"(raw: unknown) {
    fields(raw, []);
    return {
      payload: {},
      apply(
        property: Property,
        actor: Actor,
        _at: string,
        documents: DocumentAdapter,
      ) {
        requireRole(actor, "department");
        requireStatus(property, "requested");
        const supportRef = documents.departmentSupport(property.id);
        if (!supportRef) {
          throw new FujairahError(
            409,
            "support_required",
            "No Department support reference is available.",
          );
        }
        return {
          property: {
            ...property,
            introduction: { status: "introduced" as const, supportRef },
          },
          reason: "Department introduction recorded.",
          evidenceRefs: [supportRef],
        };
      },
    };
  },
  "meeting.schedule"(raw: unknown) {
    const { scheduledAt } = fields(raw, ["scheduledAt"]);
    if (
      typeof scheduledAt !== "string" ||
      !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(scheduledAt) ||
      !Number.isFinite(Date.parse(scheduledAt)) ||
      new Date(scheduledAt).toISOString() !== scheduledAt
    ) {
      throw new FujairahError(
        400,
        "invalid_payload",
        "Provide a valid UTC meeting time.",
      );
    }
    return {
      payload: { scheduledAt },
      apply(property: Property, actor: Actor) {
        requireRole(actor, "operator");
        requireStatus(property, "introduced", "scheduled");
        return {
          property: {
            ...property,
            introduction: {
              ...property.introduction,
              status: "scheduled" as const,
              scheduledAt,
            },
          },
          reason:
            property.introduction.status === "scheduled"
              ? "Senior-management meeting rescheduled."
              : "Senior-management meeting scheduled.",
        };
      },
    };
  },
  "meeting.record"(raw: unknown) {
    const input = fields(raw, [
      "participantRoles",
      "topics",
      "learnings",
      "followUp",
      "outcome",
    ]);
    const payload = {
      participantRoles: choices(input.participantRoles, participants),
      topics: choices(input.topics, topics),
      learnings: choices(input.learnings, learnings, true),
      followUp: choice(input.followUp, followUps),
      outcome: choice(input.outcome, outcomes),
    };
    if (!seniorRoles.some((role) => payload.participantRoles.includes(role))) {
      throw new FujairahError(
        400,
        "senior_role_required",
        "Select a senior hotel decision-maker role.",
      );
    }
    return {
      payload,
      apply(property: Property, actor: Actor, at: string) {
        requireRole(actor, "operator");
        requireStatus(property, "scheduled");
        if (
          !property.introduction.scheduledAt ||
          at < property.introduction.scheduledAt
        ) {
          throw new FujairahError(
            409,
            "meeting_not_due",
            "Wait until the scheduled time or correct the meeting date before recording it.",
          );
        }
        return {
          property: {
            ...property,
            introduction: {
              ...property.introduction,
              ...payload,
              status: "held" as const,
              heldAt: at,
            },
          },
          reason: "Senior-management meeting recorded.",
        };
      },
    };
  },
};

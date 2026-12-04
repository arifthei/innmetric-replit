import { choice, fields, FujairahError } from "#src/contracts";
import { definePilotAction, requireActivePilot } from "#src/pilot";

const kinds = ["listing_destination", "mobile_booking", "stay_totals"] as const;
const results = ["problem", "clear", "inconclusive"] as const;
const repairs = {
  listing_destination: ["restore_listing_link", "correct_listing_redirect"],
  mobile_booking: [
    "restore_mobile_booking_button",
    "correct_mobile_availability",
  ],
  stay_totals: ["align_tax_display", "correct_room_rate_mapping"],
} as const;
const rollbackCodes = [
  "restore_previous_setting",
  "restore_previous_link",
] as const;

function validDate(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value
  );
}

function conditions(raw: unknown) {
  const input = fields(raw, [
    "checkIn",
    "checkOut",
    "occupancy",
    "room",
    "terms",
    "taxes",
    "device",
    "channel",
  ]);
  const { checkIn, checkOut, occupancy } = input;
  if (
    !validDate(checkIn) ||
    !validDate(checkOut) ||
    checkOut <= checkIn ||
    typeof occupancy !== "number" ||
    !Number.isInteger(occupancy) ||
    occupancy < 1 ||
    occupancy > 6
  ) {
    throw new FujairahError(
      400,
      "invalid_payload",
      "Provide valid dates and occupancy for the synthetic stay.",
    );
  }
  return {
    checkIn,
    checkOut,
    occupancy,
    room: choice(input.room, ["standard", "suite"] as const),
    terms: choice(input.terms, ["refundable", "non_refundable"] as const),
    taxes: choice(input.taxes, ["included", "excluded"] as const),
    device: choice(input.device, ["mobile", "desktop"] as const),
    channel: choice(input.channel, ["direct", "ota"] as const),
  };
}

type Conditions = ReturnType<typeof conditions>;
type Kind = (typeof kinds)[number];
type Result = (typeof results)[number];
type Repair = (typeof repairs)[Kind][number];

type Check = {
  readonly at: string;
  readonly evidenceRef: string;
  readonly result: Result;
};

type Proposal = {
  readonly scopeVersion: number;
  readonly repair: Repair;
  readonly rollback: (typeof rollbackCodes)[number];
  readonly approval: { readonly actorId: string; readonly at: string } | null;
  readonly appliedAt: string | null;
  readonly rolledBackAt: string | null;
  readonly retests: readonly Check[];
};

export type Finding = {
  readonly id: string;
  readonly kind: Kind;
  readonly conditions: Conditions;
  readonly status: "observed" | "confirmed" | "open" | "resolved";
  readonly observations: readonly Check[];
  readonly proposals: readonly Proposal[];
};

export function retestedRepairs(findings: readonly Finding[]) {
  return findings.flatMap(({ proposals }) => {
    const current = proposals.at(-1);
    return current?.appliedAt && !current.rolledBackAt && current.retests.length
      ? [{ scopeVersion: current.scopeVersion, appliedAt: current.appliedAt }]
      : [];
  });
}

const evidencePrefix = "demo-evidence-";

export function hasPassedRepairAfter(
  findings: readonly Finding[],
  version: number,
) {
  return findings.some(({ proposals }) => {
    const current = proposals.at(-1);
    return (
      current?.appliedAt &&
      !current.rolledBackAt &&
      current.retests.some(
        ({ evidenceRef, result }) =>
          result === "clear" &&
          Number(evidenceRef.slice(evidencePrefix.length)) > version,
      )
    );
  });
}

function evidence(version: number, at: string, result: Result): Check {
  return { evidenceRef: `${evidencePrefix}${version}`, at, result };
}

function findingId(raw: unknown): string {
  if (typeof raw !== "string" || !/^demo-finding-[1-9]\d{0,3}$/.test(raw)) {
    throw new FujairahError(
      400,
      "invalid_payload",
      "Provide a valid synthetic finding ID.",
    );
  }
  return raw;
}

function findingFor(findings: readonly Finding[], id: string): Finding {
  const finding = findings.find((item) => item.id === id);
  if (!finding)
    throw new FujairahError(
      404,
      "finding_not_found",
      "Synthetic finding not found.",
    );
  return finding;
}

function matching(finding: Finding, actual: Conditions) {
  if (JSON.stringify(finding.conditions) !== JSON.stringify(actual)) {
    throw new FujairahError(
      409,
      "conditions_mismatch",
      "Use the same stay and booking conditions.",
    );
  }
}

function currentProposal(finding: Finding, scopeVersion: number): Proposal {
  const proposal = finding.proposals.at(-1);
  if (!proposal || proposal.scopeVersion !== scopeVersion) {
    throw new FujairahError(
      409,
      "scope_changed",
      "Review the current proposed repair scope.",
    );
  }
  return proposal;
}

function replace(
  findings: readonly Finding[],
  next: Finding,
): readonly Finding[] {
  return findings.map((item) => (item.id === next.id ? next : item));
}

function revise(
  finding: Finding,
  proposal: Proposal,
  status: Finding["status"] = finding.status,
): Finding {
  return {
    ...finding,
    status,
    proposals: [...finding.proposals.slice(0, -1), proposal],
  };
}

function scopeVersion(value: unknown) {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 1) {
    throw new FujairahError(
      400,
      "invalid_payload",
      "Provide a valid scope version.",
    );
  }
  return value;
}

function scoped(raw: unknown) {
  const input = fields(raw, ["findingId", "scopeVersion"]);
  return {
    findingId: findingId(input.findingId),
    scopeVersion: scopeVersion(input.scopeVersion),
  };
}

function check(raw: unknown) {
  const input = fields(raw, ["findingId", "conditions", "result"]);
  return {
    findingId: findingId(input.findingId),
    conditions: conditions(input.conditions),
    result: choice(input.result, results),
  };
}

export function findingsActions() {
  return {
    "findings.observe": definePilotAction(
      "operator",
      (raw) => {
        const input = fields(raw, ["kind", "conditions", "result"]);
        return {
          kind: choice(input.kind, kinds),
          conditions: conditions(input.conditions),
          result: choice(input.result, results),
        };
      },
      (state, { at, version }, payload) => {
        requireActivePilot(state, at);
        const observation = evidence(version, at, payload.result);
        const finding: Finding = {
          id: `demo-finding-${version}`,
          kind: payload.kind,
          conditions: payload.conditions,
          status: "observed",
          observations: [observation],
          proposals: [],
        };
        return {
          state: { ...state, findings: [...state.findings, finding] },
          reason: "Synthetic booking observation recorded.",
          evidenceRefs: [observation.evidenceRef],
        };
      },
    ),
    "findings.repeat": definePilotAction(
      "operator",
      check,
      (state, { at, version }, payload) => {
        requireActivePilot(state, at);
        const finding = findingFor(state.findings, payload.findingId);
        if (finding.status !== "observed") {
          throw new FujairahError(
            409,
            "invalid_transition",
            "Only an open observation can be repeated.",
          );
        }
        matching(finding, payload.conditions);
        const observation = evidence(version, at, payload.result);
        const confirmed =
          observation.result === "problem" &&
          finding.observations.at(-1)?.result === "problem";
        const next: Finding = {
          ...finding,
          observations: [...finding.observations, observation],
          status: confirmed ? "confirmed" : "observed",
        };
        return {
          state: { ...state, findings: replace(state.findings, next) },
          reason: confirmed
            ? "Matching repeat check confirmed the booking fault."
            : "Repeat check recorded without confirming a fault.",
          evidenceRefs: [observation.evidenceRef],
        };
      },
    ),
    "findings.propose": definePilotAction(
      "operator",
      (raw) => {
        const input = fields(raw, ["findingId", "repair", "rollback"]);
        return {
          findingId: findingId(input.findingId),
          repair: choice(input.repair, Object.values(repairs).flat()),
          rollback: choice(input.rollback, rollbackCodes),
        };
      },
      (state, { version, at }, payload) => {
        requireActivePilot(state, at);
        const finding = findingFor(state.findings, payload.findingId);
        const allowed: readonly Repair[] = repairs[finding.kind];
        if (!allowed.includes(payload.repair)) {
          throw new FujairahError(
            400,
            "repair_mismatch",
            "Choose a repair that matches the booking fault.",
          );
        }
        if (finding.status !== "confirmed") {
          throw new FujairahError(
            409,
            "invalid_transition",
            "Confirm the fault and roll back any applied repair before proposing a change.",
          );
        }
        const proposal: Proposal = {
          scopeVersion: version,
          repair: payload.repair,
          rollback: payload.rollback,
          approval: null,
          appliedAt: null,
          rolledBackAt: null,
          retests: [],
        };
        const next = {
          ...finding,
          proposals: [...finding.proposals, proposal],
        };
        return {
          state: { ...state, findings: replace(state.findings, next) },
          reason:
            "Repair scope and rollback instructions recorded for hotel approval.",
        };
      },
    ),
    "findings.approve": definePilotAction(
      "hotel",
      scoped,
      (state, { actor, at }, payload) => {
        requireActivePilot(state, at);
        const finding = findingFor(state.findings, payload.findingId);
        const proposal = currentProposal(finding, payload.scopeVersion);
        if (
          finding.status !== "confirmed" ||
          proposal.approval ||
          proposal.rolledBackAt
        ) {
          throw new FujairahError(
            409,
            "invalid_transition",
            "This repair scope is not awaiting approval.",
          );
        }
        const next = revise(finding, {
          ...proposal,
          approval: { actorId: actor.id, at },
        });
        return {
          state: { ...state, findings: replace(state.findings, next) },
          reason: "Hotel approved the exact proposed repair scope.",
        };
      },
    ),
    "findings.apply": definePilotAction(
      "operator",
      scoped,
      (state, { at }, payload) => {
        requireActivePilot(state, at);
        const finding = findingFor(state.findings, payload.findingId);
        const proposal = currentProposal(finding, payload.scopeVersion);
        if (
          finding.status !== "confirmed" ||
          !proposal.approval ||
          proposal.appliedAt
        ) {
          throw new FujairahError(
            409,
            "approval_required",
            "Obtain and use the current hotel approval before applying the repair.",
          );
        }
        const next = revise(finding, { ...proposal, appliedAt: at }, "open");
        return {
          state: { ...state, findings: replace(state.findings, next) },
          reason:
            "Approved repair simulated. A matching retest is still required.",
        };
      },
    ),
    "findings.retest": definePilotAction(
      "operator",
      (raw) => {
        const input = fields(raw, [
          "findingId",
          "scopeVersion",
          "conditions",
          "result",
        ]);
        const { scopeVersion: version, ...observation } = input;
        return { ...check(observation), scopeVersion: scopeVersion(version) };
      },
      (state, { at, version }, payload) => {
        requireActivePilot(state, at);
        const finding = findingFor(state.findings, payload.findingId);
        const proposal = currentProposal(finding, payload.scopeVersion);
        if (
          finding.status !== "open" ||
          !proposal.appliedAt ||
          proposal.rolledBackAt
        ) {
          throw new FujairahError(
            409,
            "invalid_transition",
            "An applied repair awaiting confirmation is required.",
          );
        }
        matching(finding, payload.conditions);
        const retest = evidence(version, at, payload.result);
        const next = revise(
          finding,
          { ...proposal, retests: [...proposal.retests, retest] },
          retest.result === "clear" ? "resolved" : "open",
        );
        return {
          state: { ...state, findings: replace(state.findings, next) },
          reason:
            retest.result === "clear"
              ? "Matching retest resolved the finding."
              : "Matching retest did not resolve the finding.",
          evidenceRefs: [retest.evidenceRef],
        };
      },
    ),
    "findings.rollback": definePilotAction(
      "operator",
      scoped,
      (state, { at }, payload) => {
        requireActivePilot(state, at);
        const finding = findingFor(state.findings, payload.findingId);
        const proposal = currentProposal(finding, payload.scopeVersion);
        if (
          finding.status !== "open" ||
          !proposal.appliedAt ||
          proposal.rolledBackAt
        ) {
          throw new FujairahError(
            409,
            "invalid_transition",
            "An unresolved applied repair is required to simulate a rollback.",
          );
        }
        const next = revise(
          finding,
          { ...proposal, rolledBackAt: at },
          "confirmed",
        );
        return {
          state: { ...state, findings: replace(state.findings, next) },
          reason: "Repair rollback simulated. A new scope can now be proposed.",
        };
      },
    ),
  };
}

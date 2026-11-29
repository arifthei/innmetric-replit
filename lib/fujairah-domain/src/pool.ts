import {
  choice,
  fields,
  FujairahError,
  type DomainContext,
  type FujairahModule,
} from "#src/contracts";

const bases = [
  "revenue_delta_share",
  "subscription_share",
  "both",
  "fixed_amount",
] as const;
type Basis = (typeof bases)[number];

const pilot = { currency: "AED", transfersMinor: 0, balanceMinor: 0 } as const;

function whole(value: unknown, maximum: number, minimum = 0) {
  if (
    typeof value !== "number" ||
    !Number.isSafeInteger(value) ||
    value < minimum ||
    value > maximum
  ) {
    throw new FujairahError(
      400,
      "invalid_payload",
      "Provide a supported non-negative whole number.",
    );
  }
  return value;
}

function day(value: unknown) {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    !Number.isFinite(Date.parse(value)) ||
    new Date(value).toISOString().slice(0, 10) !== value
  ) {
    throw new FujairahError(
      400,
      "invalid_payload",
      "Provide a valid cycle date.",
    );
  }
  return value;
}

function configure(raw: unknown) {
  const input = fields(raw, [
    "basis",
    "terms",
    "startsOn",
    "endsOn",
    "minimumClients",
    "minimumCollectedRevenueMinor",
  ]);
  const basis = choice(input.basis, bases);
  const startsOn = day(input.startsOn);
  const endsOn = day(input.endsOn);
  if (startsOn >= endsOn) {
    throw new FujairahError(
      400,
      "invalid_payload",
      "The cycle end must be after its start.",
    );
  }
  const revenueDelta = basis === "revenue_delta_share" || basis === "both";
  const subscription = basis === "subscription_share" || basis === "both";
  const terms = fields(input.terms, [
    ...(revenueDelta ? ["revenueDeltaBasisPoints"] : []),
    ...(subscription ? ["subscriptionBasisPoints"] : []),
    ...(basis === "fixed_amount" ? ["fixedAmountMinor"] : []),
  ]);
  return {
    basis,
    startsOn,
    endsOn,
    minimumClients: whole(input.minimumClients, 1_000_000, 1),
    minimumCollectedRevenueMinor: whole(
      input.minimumCollectedRevenueMinor,
      1_000_000_000,
      1,
    ),
    revenueDeltaBasisPoints: revenueDelta
      ? whole(terms.revenueDeltaBasisPoints, 10_000, 1)
      : null,
    subscriptionBasisPoints: subscription
      ? whole(terms.subscriptionBasisPoints, 10_000, 1)
      : null,
    fixedAmountMinor:
      basis === "fixed_amount"
        ? whole(terms.fixedAmountMinor, 1_000_000_000, 1)
        : null,
  };
}

function evaluation(raw: unknown) {
  const input = fields(raw, [
    "cycleRevision",
    "billableClients",
    "collectedRevenueMinor",
    "collectedDeltaLinkedMinor",
    "collectedSubscriptionMinor",
  ]);
  const collectedRevenueMinor = whole(
    input.collectedRevenueMinor,
    1_000_000_000,
  );
  const collectedDeltaLinkedMinor = whole(
    input.collectedDeltaLinkedMinor,
    collectedRevenueMinor,
  );
  const collectedSubscriptionMinor = whole(
    input.collectedSubscriptionMinor,
    collectedRevenueMinor,
  );
  if (
    collectedDeltaLinkedMinor + collectedSubscriptionMinor >
    collectedRevenueMinor
  ) {
    throw new FujairahError(
      400,
      "invalid_payload",
      "The two collected revenue components must be disjoint and within total collections.",
    );
  }
  return {
    cycleRevision: whole(input.cycleRevision, Number.MAX_SAFE_INTEGER, 1),
    billableClients: whole(input.billableClients, 1_000_000),
    collectedRevenueMinor,
    collectedDeltaLinkedMinor,
    collectedSubscriptionMinor,
  };
}

type Assessment = ReturnType<typeof evaluation> & {
  readonly revision: number;
  readonly proposedMinor: number;
  readonly eligible: boolean;
};
type Cycle = ReturnType<typeof configure> & {
  readonly revision: number;
  readonly cycleRef: string;
  readonly assessment: Assessment | null;
  readonly receipt: {
    readonly receiptRef: string;
    readonly at: string;
    readonly amountMinor: number;
    readonly status: "simulated_cleared";
  } | null;
};
type Pool = {
  readonly cycle: Cycle | null;
  readonly activeCycle?: Cycle | null;
  readonly completedCycles: readonly Cycle[];
};
const initial: Pool = { cycle: null, completedCycles: [] };

function current(
  context: DomainContext<null>,
  revision: number,
  includeEnded = false,
) {
  const pool = (context.data as Pool | null) ?? initial;
  const cycle =
    pool.cycle?.revision === revision
      ? pool.cycle
      : pool.activeCycle?.revision === revision
        ? pool.activeCycle
        : includeEnded
          ? pool.completedCycles.find((item) => item.revision === revision)
          : undefined;
  if (!cycle) {
    throw new FujairahError(
      409,
      "cycle_changed",
      "Review the current future installment cycle.",
    );
  }
  if (cycle.receipt) {
    throw new FujairahError(
      409,
      "cycle_closed",
      "This simulated installment has already been cleared.",
    );
  }
  return { pool, cycle };
}

export const poolModule: FujairahModule = {
  id: "pool",
  scope: "programme",
  actions: {
    "pool.configure"(raw) {
      const payload = configure(raw);
      return {
        payload,
        apply({ actor, at, data, version }) {
          if (actor.role !== "department") {
            throw new FujairahError(
              403,
              "forbidden",
              "Only the Department can record negotiated pool terms.",
            );
          }
          const pool = (data as Pool | null) ?? initial;
          const today = at.slice(0, 10);
          const completedCycles = [...pool.completedCycles];
          let activeCycle: Cycle | null = null;
          for (const cycle of [pool.activeCycle, pool.cycle]) {
            if (!cycle) continue;
            if (cycle.receipt || cycle.endsOn <= today) {
              completedCycles.push(cycle);
            } else if (cycle.assessment && cycle.startsOn <= today) {
              activeCycle = cycle;
            }
          }
          const prior = activeCycle ?? completedCycles.at(-1);
          if (
            payload.startsOn <= today ||
            (prior && payload.startsOn <= prior.endsOn)
          ) {
            throw new FujairahError(
              409,
              "invalid_cycle",
              "Choose a future installment cycle after the current or last ended cycle.",
            );
          }
          return {
            data: {
              completedCycles,
              activeCycle,
              cycle: {
                ...payload,
                revision: version,
                cycleRef: `demo-pool-cycle-${version}`,
                assessment: null,
                receipt: null,
              },
            },
            reason: "Future simulated installment cycle configured.",
          };
        },
      };
    },
    "pool.evaluate"(raw) {
      const payload = evaluation(raw);
      return {
        payload,
        apply(context) {
          if (context.actor.role !== "operator") {
            throw new FujairahError(
              403,
              "forbidden",
              "Only InnMetric can assess its synthetic collections.",
            );
          }
          const { pool, cycle } = current(context, payload.cycleRevision);
          const proposedMinor =
            cycle.fixedAmountMinor ??
            Math.floor(
              (payload.collectedDeltaLinkedMinor *
                (cycle.revenueDeltaBasisPoints ?? 0)) /
                10_000,
            ) +
              Math.floor(
                (payload.collectedSubscriptionMinor *
                  (cycle.subscriptionBasisPoints ?? 0)) /
                  10_000,
              );
          const eligible =
            payload.billableClients >= cycle.minimumClients &&
            payload.collectedRevenueMinor >=
              cycle.minimumCollectedRevenueMinor &&
            proposedMinor > 0 &&
            proposedMinor <= payload.collectedRevenueMinor;
          const assessed: Cycle = {
            ...cycle,
            assessment: {
              ...payload,
              revision: context.version,
              proposedMinor,
              eligible,
            },
          };
          return {
            data: {
              ...pool,
              ...(pool.activeCycle === cycle
                ? { activeCycle: assessed }
                : { cycle: assessed }),
            },
            reason: "Future installment eligibility simulated.",
          };
        },
      };
    },
    "pool.record_receipt"(raw) {
      const input = fields(raw, ["cycleRevision", "assessmentRevision"]);
      const payload = {
        cycleRevision: whole(input.cycleRevision, Number.MAX_SAFE_INTEGER, 1),
        assessmentRevision: whole(
          input.assessmentRevision,
          Number.MAX_SAFE_INTEGER,
          1,
        ),
      };
      return {
        payload,
        apply(context) {
          const { actor, at, version } = context;
          if (actor.role !== "department") {
            throw new FujairahError(
              403,
              "forbidden",
              "Only the Department can record a simulated cleared receipt.",
            );
          }
          const { pool, cycle } = current(context, payload.cycleRevision, true);
          if (cycle.assessment?.revision !== payload.assessmentRevision) {
            throw new FujairahError(
              409,
              "assessment_changed",
              "Review the current installment assessment.",
            );
          }
          if (!cycle.assessment.eligible || at.slice(0, 10) < cycle.endsOn) {
            throw new FujairahError(
              409,
              "installment_not_due",
              "The simulated installment must be eligible and the cycle ended.",
            );
          }
          const cleared: Cycle = {
            ...cycle,
            receipt: {
              receiptRef: `demo-pool-receipt-${version}`,
              at,
              amountMinor: cycle.assessment.proposedMinor,
              status: "simulated_cleared",
            },
          };
          return {
            data:
              pool.cycle === cycle
                ? { ...pool, cycle: cleared }
                : pool.activeCycle === cycle
                  ? { ...pool, activeCycle: cleared }
                  : {
                      ...pool,
                      completedCycles: pool.completedCycles.map((item) =>
                        item === cycle ? cleared : item,
                      ),
                    },
            reason:
              "Department recorded a simulated future receipt; no funds moved.",
          };
        },
      };
    },
  },
  project({ actor, data }) {
    if (actor.role !== "operator" && actor.role !== "department")
      return undefined;
    return {
      owner: "department",
      dataMode: "synthetic",
      pilot,
      ...((data as Pool | null) ?? initial),
    };
  },
};

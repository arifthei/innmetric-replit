import { demoAdapters, type BillingAdapter } from "#src/adapters";
import {
  choice,
  fields,
  FujairahError,
  type DomainContext,
  type FujairahModule,
  type JsonValue,
  type PreparedAction,
  type Property,
  type Role,
} from "#src/contracts";
import { findingsActions, type Finding } from "#src/findings";
import { subscriptionActions, type Subscription } from "#src/subscription";

const day = 24 * 60 * 60 * 1000;
export const pilotDays = 45;
const exampleAedRatesMinor = { standard: 2_751, premium: 3_595 } as const;

type Context = DomainContext<Readonly<Property>>;
type Plan = keyof typeof exampleAedRatesMinor;

type Offer = {
  readonly revision: number;
  readonly arm: "free" | "paid";
  readonly priceMinor: number;
  readonly currency: "AED";
  readonly plan: Plan;
  readonly roomCount: number;
  readonly monthlyPriceMinor: number;
  readonly monthlyCurrency: "AED";
  readonly discountBasisPoints: number;
  readonly autoStart: true;
  readonly options: readonly ["cancel", "discounted_month", "free_month"];
};

export type Participation = {
  readonly signedAt: string;
  readonly endsAt: string;
  readonly offer: Offer;
};

export type PilotState = {
  readonly offer: Offer | null;
  readonly participation: Participation | null;
  readonly findings: readonly Finding[];
  readonly subscription: Subscription;
};

type StateChange = {
  readonly state: PilotState;
  readonly reason: string;
  readonly evidenceRefs?: readonly string[];
};

type Action = (raw: unknown) => PreparedAction<Readonly<Property>>;

const initial: PilotState = {
  offer: null,
  participation: null,
  findings: [],
  subscription: { status: "pending", option: "regular" },
};

export function definePilotAction<T extends JsonValue>(
  role: Role | "clock",
  parse: (raw: unknown) => T,
  apply: (state: PilotState, context: Context, payload: T) => StateChange,
): Action {
  return (raw) => {
    const payload = parse(raw);
    return {
      payload,
      apply(context) {
        if (context.property.track !== "service") {
          throw new FujairahError(
            409,
            "service_track_required",
            "This action requires the service track.",
          );
        }
        if (role !== "clock" && context.actor.role !== role) {
          throw new FujairahError(
            403,
            "forbidden",
            "The selected role cannot take this action.",
          );
        }
        const { state, ...event } = apply(
          (context.data as PilotState | null) ?? initial,
          context,
          payload,
        );
        return { ...event, data: state };
      },
    };
  };
}

export function requireParticipation(
  participation: Participation | null,
): Participation {
  if (!participation)
    throw new FujairahError(
      409,
      "signature_required",
      "Sign the pilot offer first.",
    );
  return participation;
}

export function requireActivePilot(state: PilotState, at: string) {
  const { signedAt, endsAt } = requireParticipation(state.participation);
  if (
    at < signedAt ||
    at >= endsAt ||
    state.subscription.status === "active" ||
    (state.subscription.status === "cancelled" && state.subscription.conversion)
  ) {
    throw new FujairahError(
      409,
      "pilot_inactive",
      "This action requires an active 45-day pilot.",
    );
  }
}

export function createPilotModule({
  paidPriceMinor = 53_000,
  discountBasisPoints = 5_000,
  billing = demoAdapters.billing,
}: {
  readonly paidPriceMinor?: number;
  readonly discountBasisPoints?: number;
  readonly billing?: BillingAdapter;
} = {}): FujairahModule {
  if (!Number.isSafeInteger(paidPriceMinor) || paidPriceMinor <= 0) {
    throw new Error(
      "Configure a positive paid pilot amount in AED minor units.",
    );
  }
  if (
    !Number.isInteger(discountBasisPoints) ||
    discountBasisPoints <= 0 ||
    discountBasisPoints >= 10_000
  ) {
    throw new Error("Configure a discount between zero and 100 percent.");
  }

  return {
    id: "pilot",
    scope: "property",
    validateTrackChange({ data }, next) {
      if (next === "meeting" && (data as PilotState | null)?.participation) {
        throw new FujairahError(
          409,
          "pilot_signed",
          "The track cannot change after the hotel signs the pilot terms.",
        );
      }
    },
    actions: {
      "pilot.offer": definePilotAction(
        "operator",
        (raw) => {
          const input = fields(raw, ["arm", "plan"]);
          return {
            arm: choice(input.arm, ["free", "paid"] as const),
            plan: choice(input.plan, ["standard", "premium"] as const),
          };
        },
        (state, { property, version }, { arm, plan }) => {
          if (
            property.introduction.status === "not_requested" ||
            property.introduction.status === "requested"
          ) {
            throw new FujairahError(
              409,
              "introduction_required",
              "Record the Department introduction before offering a pilot.",
            );
          }
          if (state.participation) {
            throw new FujairahError(
              409,
              "terms_locked",
              "Signed pilot terms cannot be changed.",
            );
          }
          const offer: Offer = {
            revision: version,
            arm,
            priceMinor: arm === "free" ? 0 : paidPriceMinor,
            currency: "AED",
            plan,
            roomCount: property.roomCount,
            monthlyPriceMinor: exampleAedRatesMinor[plan] * property.roomCount,
            monthlyCurrency: "AED",
            discountBasisPoints,
            autoStart: true,
            options: ["cancel", "discounted_month", "free_month"],
          };
          return {
            state: { ...state, offer },
            reason: "Pilot offer and subscription options disclosed.",
          };
        },
      ),
      "pilot.sign": definePilotAction(
        "hotel",
        (raw) => {
          const { offerRevision } = fields(raw, ["offerRevision"]);
          if (
            typeof offerRevision !== "number" ||
            !Number.isSafeInteger(offerRevision) ||
            offerRevision < 1
          ) {
            throw new FujairahError(
              400,
              "invalid_payload",
              "Provide a valid offer revision.",
            );
          }
          return { offerRevision };
        },
        (state, { at }, { offerRevision }) => {
          if (state.participation) {
            throw new FujairahError(
              409,
              "terms_locked",
              "Signed pilot terms cannot be changed.",
            );
          }
          if (!state.offer || state.offer.revision !== offerRevision) {
            throw new FujairahError(
              409,
              "offer_changed",
              "Review the current pilot offer before signing.",
            );
          }
          const participation: Participation = {
            signedAt: at,
            endsAt: new Date(Date.parse(at) + pilotDays * day).toISOString(),
            offer: state.offer,
          };
          return {
            state: { ...state, participation },
            reason:
              "Hotel signed the pilot terms, including advance subscription notice.",
          };
        },
      ),
      ...findingsActions(),
      ...subscriptionActions(billing),
    },
    project({ property, data }) {
      if (property.track !== "service") return undefined;
      return {
        ...((data as PilotState | null) ?? initial),
        durationDays: pilotDays,
      };
    },
  };
}

export const pilotModule = createPilotModule();

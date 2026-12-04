import {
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
type Context = DomainContext<Readonly<Property>>;

type Offer = {
  readonly revision: number;
  readonly priceMinor: 0;
  readonly currency: "AED";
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
  subscription: { status: "not_offered" },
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

export function createPilotModule(): FujairahModule {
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
          fields(raw, []);
          return {};
        },
        (state, { property, version }) => {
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
            priceMinor: 0,
            currency: "AED",
          };
          return {
            state: { ...state, offer },
            reason:
              "Voluntary, fee-free pilot offered without billing consent.",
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
              "Hotel signed the free pilot scope only. No billing consent was given.",
          };
        },
      ),
      ...findingsActions(),
      ...subscriptionActions(),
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

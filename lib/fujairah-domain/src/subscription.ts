import type { BillingAdapter } from "#src/adapters";
import { choice, fields, FujairahError, type Session } from "#src/contracts";
import {
  definePilotAction,
  requireParticipation,
  type Participation,
  type PilotState,
} from "#src/pilot";

type Option = "regular" | "discounted_month" | "free_month";
type Active = {
  readonly status: "active";
  readonly option: Option;
  readonly startedAt: string;
  readonly firstMonth: ReturnType<BillingAdapter["preview"]>;
};

export type Subscription =
  | { readonly status: "pending"; readonly option: Option }
  | Active
  | {
      readonly status: "cancelled";
      readonly option: Option;
      readonly cancelledAt: string;
      readonly conversion: Active | null;
    };

function convert(
  subscription: Subscription,
  participating: Participation,
  billing: BillingAdapter,
): Active {
  const { option } = subscription;
  const { monthlyPriceMinor, monthlyCurrency, discountBasisPoints } =
    participating.offer;
  const amountMinor =
    option === "free_month"
      ? 0
      : option === "discounted_month"
        ? Math.round(
            (monthlyPriceMinor * (10_000 - discountBasisPoints)) / 10_000,
          )
        : monthlyPriceMinor;
  return {
    status: "active",
    option,
    startedAt: participating.endsAt,
    firstMonth: billing.preview({ amountMinor, currency: monthlyCurrency }),
  };
}

export function settleDueSubscriptions(
  session: Session,
  at: string,
  billing: BillingAdapter,
): Session {
  const pilots = session.extensions.pilot;
  if (!pilots) return session;
  let next = pilots;
  for (const [id, data] of Object.entries(pilots)) {
    const pilot = data as PilotState;
    if (
      pilot.participation &&
      pilot.subscription.status === "pending" &&
      at >= pilot.participation.endsAt
    ) {
      next = {
        ...next,
        [id]: {
          ...pilot,
          subscription: convert(
            pilot.subscription,
            pilot.participation,
            billing,
          ),
        },
      };
    }
  }
  return next === pilots
    ? session
    : { ...session, extensions: { ...session.extensions, pilot: next } };
}

function noOptions(raw: unknown) {
  fields(raw, []);
  return {};
}

export function subscriptionActions(billing: BillingAdapter) {
  return {
    "subscription.select_option": definePilotAction(
      "hotel",
      (raw) => ({
        option: choice(fields(raw, ["option"]).option, [
          "regular",
          "discounted_month",
          "free_month",
        ] as const),
      }),
      (state, { at }, { option }) => {
        const { endsAt } = requireParticipation(state.participation);
        if (at >= endsAt || state.subscription.status !== "pending") {
          throw new FujairahError(
            409,
            "option_closed",
            "First-month options close when the pilot ends.",
          );
        }
        return {
          state: { ...state, subscription: { status: "pending", option } },
          reason: "First-month subscription option recorded.",
        };
      },
    ),
    "clock.day_45": definePilotAction(
      "clock",
      noOptions,
      (state, { actor, at }) => {
        if (actor.role === "hotel") {
          throw new FujairahError(
            403,
            "forbidden",
            "Only programme roles can advance the demo clock.",
          );
        }
        const participating = requireParticipation(state.participation);
        if (at < participating.endsAt) {
          throw new FujairahError(
            409,
            "closeout_not_due",
            "Advance the demo clock to day 45.",
          );
        }
        return {
          state:
            state.subscription.status === "pending"
              ? {
                  ...state,
                  subscription: convert(
                    state.subscription,
                    participating,
                    billing,
                  ),
                }
              : state,
          reason:
            "Demo clock moved to pilot close. Any due subscription conversion is simulated.",
        };
      },
    ),
    "subscription.advance": definePilotAction(
      "clock",
      noOptions,
      (state, { at }) => {
        const participating = requireParticipation(state.participation);
        if (
          at < participating.endsAt ||
          state.subscription.status !== "pending"
        ) {
          throw new FujairahError(
            409,
            "conversion_not_due",
            "No subscription conversion is due.",
          );
        }
        return {
          state: {
            ...state,
            subscription: convert(state.subscription, participating, billing),
          },
          reason:
            "Subscription started automatically at pilot close. Billing is simulated.",
        };
      },
    ),
    "subscription.cancel": definePilotAction(
      "hotel",
      noOptions,
      (state, { at }) => {
        const participating = requireParticipation(state.participation);
        const current = state.subscription;
        if (current.status === "cancelled") {
          throw new FujairahError(
            409,
            "subscription_cancelled",
            "The subscription is already cancelled.",
          );
        }
        const conversion =
          current.status === "active"
            ? current
            : at >= participating.endsAt
              ? convert(current, participating, billing)
              : null;
        return {
          state: {
            ...state,
            subscription: {
              status: "cancelled",
              option: current.option,
              cancelledAt: at,
              conversion,
            },
          },
          reason: conversion
            ? "Hotel ended the subscription."
            : "Hotel cancelled before automatic conversion.",
        };
      },
    ),
  };
}

import {
  fields,
  FujairahError,
  type DomainContext,
  type Property,
} from "#src/contracts";
import {
  definePilotAction,
  requireParticipation,
  type PilotState,
} from "#src/pilot";
import { projectWorksheet } from "#src/worksheet";

type Quote = {
  readonly revision: number;
  readonly worksheetRevision: number;
  readonly offeredAt: string;
};

type Active = {
  readonly status: "active";
  readonly quote: Quote;
  readonly acceptedAt: string;
  readonly startedAt: string;
};

export type Subscription =
  | { readonly status: "not_offered" }
  | { readonly status: "offered" | "declined"; readonly quote: Quote }
  | Active
  | {
      readonly status: "cancelled";
      readonly cancelledAt: string;
      readonly conversion: Active | null;
    };

function noOptions(raw: unknown) {
  fields(raw, []);
  return {};
}

function readRevision(raw: unknown) {
  const { quoteRevision } = fields(raw, ["quoteRevision"]);
  if (
    typeof quoteRevision !== "number" ||
    !Number.isSafeInteger(quoteRevision) ||
    quoteRevision < 1
  ) {
    throw new FujairahError(
      400,
      "invalid_payload",
      "Provide the current quote revision.",
    );
  }
  return { quoteRevision };
}

function reviewedWorksheet(
  state: PilotState,
  context: DomainContext<Readonly<Property>>,
) {
  const { endsAt } = requireParticipation(state.participation);
  const worksheet = projectWorksheet(
    context.extensionData("measurement"),
    state.findings,
    context.auditEvent,
    false,
  );
  if (
    context.at < endsAt ||
    worksheet?.status !== "reconciled" ||
    worksheet.measurement.evidenceStatus === "indicative"
  ) {
    throw new FujairahError(
      409,
      "evidence_review_required",
      "Close the free pilot and reconcile the final worksheet before offering ongoing service.",
    );
  }
  return worksheet.worksheetRevision;
}

function currentQuote(state: PilotState, revision: number) {
  if (
    state.subscription.status !== "offered" ||
    state.subscription.quote.revision !== revision
  ) {
    throw new FujairahError(
      409,
      "quote_changed",
      "Review the current ongoing service quote.",
    );
  }
  return state.subscription.quote;
}

export function subscriptionActions() {
  return {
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
        if (at < requireParticipation(state.participation).endsAt) {
          throw new FujairahError(
            409,
            "closeout_not_due",
            "Advance the demo clock to day 45.",
          );
        }
        return {
          state,
          reason:
            "Demo clock moved to pilot close. No subscription starts automatically.",
        };
      },
    ),
    "subscription.offer": definePilotAction(
      "operator",
      noOptions,
      (state, context) => {
        if (state.subscription.status === "active") {
          throw new FujairahError(
            409,
            "subscription_active",
            "The hotel already accepted ongoing service.",
          );
        }
        const quote = {
          revision: context.version,
          worksheetRevision: reviewedWorksheet(state, context),
          offeredAt: context.at,
        };
        return {
          state: { ...state, subscription: { status: "offered", quote } },
          reason:
            "An illustrative ongoing service quote is ready for separate hotel acceptance.",
        };
      },
    ),
    "subscription.accept": definePilotAction(
      "hotel",
      readRevision,
      (state, context, { quoteRevision }) => {
        const quote = currentQuote(state, quoteRevision);
        if (quote.worksheetRevision !== reviewedWorksheet(state, context)) {
          throw new FujairahError(
            409,
            "quote_changed",
            "Request a quote for the current evidence revision.",
          );
        }
        return {
          state: {
            ...state,
            subscription: {
              status: "active",
              quote,
              acceptedAt: context.at,
              startedAt: context.at,
            },
          },
          reason:
            "Hotel separately signed the current synthetic quote after evidence review. No invoice or payment was issued.",
        };
      },
    ),
    "subscription.decline": definePilotAction(
      "hotel",
      readRevision,
      (state, _context, { quoteRevision }) => ({
        state: {
          ...state,
          subscription: {
            status: "declined",
            quote: currentQuote(state, quoteRevision),
          },
        },
        reason: "Hotel declined ongoing service. Nothing was billed.",
      }),
    ),
    "subscription.cancel": definePilotAction(
      "hotel",
      noOptions,
      (state, { at }) => {
        if (state.subscription.status !== "active") {
          throw new FujairahError(
            409,
            "subscription_inactive",
            "There is no active subscription to cancel.",
          );
        }
        return {
          state: {
            ...state,
            subscription: {
              status: "cancelled",
              cancelledAt: at,
              conversion: state.subscription,
            },
          },
          reason: "Hotel ended the simulated subscription.",
        };
      },
    ),
  };
}

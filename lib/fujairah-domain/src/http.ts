import {
  FujairahError,
  type ActionEnvelope,
  type Actor,
  type Session,
} from "#src/contracts";
import {
  contractVersion,
  isRequestKey,
  parseAction,
  runtime,
} from "#src/index";
import { exportFujairah } from "#src/export";
import { retestedRepairs } from "#src/findings";
import { measurementWindow } from "#src/measurement-period";
import type { PilotState } from "#src/pilot";
import { settleDueSubscriptions } from "#src/subscription";

export interface FujairahStore {
  getWithMetadata(
    id: string,
    options: { type: "json" },
  ): Promise<{ data: Session; etag: string } | null>;
  setJSON(
    id: string,
    data: Session,
    options: { onlyIfNew: true } | { onlyIfMatch: string },
  ): Promise<{ modified: boolean }>;
}

const headers = {
  "Cache-Control": "private, no-store",
  Vary: "X-Fujairah-Session, X-Fujairah-Role",
};
export const maxBodyBytes = 8192;
const maxAttempts = 4;

function response(
  data: unknown,
  status = 200,
  extraHeaders: Record<string, string> = {},
) {
  return Response.json(data, {
    status,
    headers: { ...headers, ...extraHeaders },
  });
}

function failure(
  status: number,
  code: string,
  error: string,
  extraHeaders?: Record<string, string>,
) {
  return response({ code, error }, status, extraHeaders);
}

async function readAction(request: Request) {
  if (
    request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
    "application/json"
  ) {
    throw new FujairahError(415, "invalid_content_type", "Send a JSON action.");
  }
  const reader = request.body?.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let body = "";
  try {
    while (reader) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBodyBytes) {
        await reader.cancel();
        throw new FujairahError(
          413,
          "action_too_large",
          "This demo action is too large.",
        );
      }
      body += decoder.decode(value, { stream: true });
    }
    return JSON.parse(body + decoder.decode());
  } catch (error) {
    if (error instanceof FujairahError) throw error;
    throw new FujairahError(400, "invalid_json", "Invalid JSON action.");
  } finally {
    reader?.releaseLock();
  }
}

function sessionTime(state: Session, wallTime: string) {
  if (state.clockOffsetMs === undefined) {
    return state.events.reduce(
      (latest, event) => (event.at > latest ? event.at : latest),
      wallTime,
    );
  }
  return new Date(Date.parse(wallTime) + state.clockOffsetMs).toISOString();
}

function actionTime(
  state: Session,
  actor: Actor,
  action: ActionEnvelope,
  requested: string | null,
  now: string,
) {
  let at = sessionTime(state, now);
  if (actor.role === "hotel") return at;
  if (
    (action.type === "clock.day_45" ||
      (requested === "due" && action.type === "subscription.advance")) &&
    action.propertyId
  ) {
    const view = runtime.project(state, actor, action.propertyId);
    const endsAt = view.properties[0].extensions.pilot as
      { participation?: { endsAt?: string } } | undefined;
    if (endsAt?.participation?.endsAt && endsAt.participation.endsAt > at)
      at = endsAt.participation.endsAt;
  }
  if (
    requested === "due" &&
    action.type === "measurement.record" &&
    actor.role === "operator" &&
    action.propertyId &&
    (action.payload as { scenario?: string } | null)?.scenario === "comparable"
  ) {
    const view = runtime.project(state, actor, action.propertyId);
    const pilot = view.properties[0].extensions.pilot as PilotState | undefined;
    if (pilot?.participation && at >= pilot.participation.endsAt) {
      const window = measurementWindow(
        "comparable",
        retestedRepairs(pilot.findings),
      );
      if (window && window.endsAt > at) at = window.endsAt;
    }
  }
  if (
    requested === "due" &&
    action.type === "pool.record_receipt" &&
    action.propertyId === null &&
    actor.role === "department"
  ) {
    const pool = runtime.project(state, actor).programme.pool as
      | {
          cycle?: Cycle | null;
          activeCycle?: Cycle | null;
          completedCycles?: readonly Cycle[];
        }
      | undefined;
    const cycle = [
      pool?.cycle,
      pool?.activeCycle,
      ...(pool?.completedCycles ?? []),
    ].find(
      (item) =>
        item?.revision ===
        (action.payload as { cycleRevision?: number } | null)?.cycleRevision,
    );
    const endsAt = cycle && `${cycle.endsOn}T00:00:00.000Z`;
    if (endsAt && endsAt > at) at = endsAt;
  }
  return at;
}

type Cycle = { revision: number; endsOn: string };

function hasLegacySubscriptionPricing(session: Session) {
  return Object.values(session.extensions.pilot ?? {}).some((data) => {
    const offer = (data as PilotState | null)?.offer;
    return offer != null && offer.monthlyCurrency !== "AED";
  });
}

export function createFujairahHandler({
  base,
  getStore,
  newId = () => crypto.randomUUID(),
  now = () => new Date().toISOString(),
}: {
  base: string;
  getStore: () => FujairahStore;
  newId?: () => string;
  now?: () => string;
}) {
  const routes: Readonly<Record<string, string>> = {
    [base + "/sessions"]: "POST",
    [base + "/session"]: "GET",
    [base + "/actions"]: "POST",
  };
  return async function handle(request: Request) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/$/, "");
    if (!Object.hasOwn(routes, path)) {
      return failure(404, "not_found", "Unknown Fujairah demo route.");
    }
    if (request.method !== routes[path]) {
      return failure(405, "method_not_allowed", "Method unavailable.", {
        Allow: routes[path],
      });
    }
    try {
      const creating = path === base + "/sessions";
      const sessionId = request.headers.get("X-Fujairah-Session");
      if (!creating && !isRequestKey(sessionId)) {
        return failure(
          400,
          "session_required",
          "Open a Fujairah demo session first.",
        );
      }
      const actor = runtime.adapters.auth.resolve({
        sessionId: creating ? undefined : (sessionId ?? undefined),
        roleHint: request.headers.get("X-Fujairah-Role") ?? undefined,
      });
      if (!actor) {
        return failure(403, "forbidden", "Choose a supported demo role.");
      }

      if (creating) {
        const store = getStore();
        const state = runtime.createSession();
        const view = runtime.project(state, actor);
        for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
          const id = newId();
          if ((await store.setJSON(id, state, { onlyIfNew: true })).modified) {
            return response(
              { ...view, now: sessionTime(state, now()), sessionId: id },
              201,
            );
          }
        }
        return failure(
          503,
          "session_unavailable",
          "Could not open a demo session. Try again.",
        );
      }

      const action =
        path === base + "/actions"
          ? parseAction(await readAction(request))
          : null;
      const propertyId = url.searchParams.get("propertyId") ?? undefined;
      const store = getStore();
      const at = now();
      for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
        const saved = await store.getWithMetadata(sessionId!, { type: "json" });
        if (!saved)
          return failure(
            404,
            "session_not_found",
            "This demo session has expired. Open a new one.",
          );
        if (
          saved.data.contractVersion !== contractVersion ||
          saved.data.dataMode !== "synthetic" ||
          hasLegacySubscriptionPricing(saved.data)
        ) {
          return failure(
            409,
            "session_incompatible",
            "This demo has changed. Open a new session.",
          );
        }
        if (!action) {
          const currentTime = sessionTime(saved.data, at);
          const current = settleDueSubscriptions(
            saved.data,
            currentTime,
            runtime.adapters.billing,
          );
          const view = runtime.project(current, actor, propertyId);
          const audience = url.searchParams.get("export");
          if (!audience) return response({ ...view, now: currentTime });
          if (audience !== "viewer" && audience !== "public") {
            return failure(
              400,
              "export_unavailable",
              "Choose an available demo export.",
            );
          }
          return response(exportFujairah(view, { audience, propertyId }));
        }

        const simulatedAt = actionTime(
          saved.data,
          actor,
          action,
          request.headers.get("X-Fujairah-Simulate"),
          at,
        );
        const updated = runtime.applyAction(
          saved.data,
          actor,
          action,
          simulatedAt,
        );
        const next =
          updated === saved.data
            ? updated
            : {
                ...settleDueSubscriptions(
                  updated,
                  simulatedAt,
                  runtime.adapters.billing,
                ),
                clockOffsetMs: Date.parse(simulatedAt) - Date.parse(at),
              };
        if (
          next === saved.data ||
          (await store.setJSON(sessionId!, next, { onlyIfMatch: saved.etag }))
            .modified
        ) {
          const currentTime = sessionTime(next, at);
          const current =
            next === saved.data
              ? settleDueSubscriptions(
                  next,
                  currentTime,
                  runtime.adapters.billing,
                )
              : next;
          return response({
            ...runtime.project(current, actor),
            now: currentTime,
          });
        }
      }
      return failure(
        409,
        "version_conflict",
        "Another change was just saved. Refresh the demo and try again.",
      );
    } catch (error) {
      if (error instanceof FujairahError)
        return failure(error.status, error.code, error.message);
      return failure(
        503,
        "demo_unavailable",
        "The Fujairah demo could not load. Try again.",
      );
    }
  };
}

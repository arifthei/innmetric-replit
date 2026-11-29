import type { createRuntime } from "../../../../lib/fujairah-domain/src/index";
import { resolveApiBase } from "./demo-api";

export type FujairahView = ReturnType<
  ReturnType<typeof createRuntime>["project"]
> & { now: string };
export type DemoRole = "operator" | "department" | "hotel-dune" | "hotel-cove";
export type Action = {
  type: string;
  propertyId: string | null;
  payload?: object;
  simulate?: boolean;
};

const base = resolveApiBase(import.meta.env.VITE_DEMO_API_BASE) + "/fujairah";
const key = "innmetric-fujairah-session-v1";

export class DemoError extends Error {
  constructor(
    message: string,
    public readonly code: string,
  ) {
    super(message);
  }
}

async function request<T>(
  path: string,
  role: DemoRole,
  sessionId?: string,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("X-Fujairah-Role", role);
  if (sessionId) headers.set("X-Fujairah-Session", sessionId);
  let response: Response;
  try {
    response = await fetch(base + path, { ...init, headers });
  } catch {
    throw new DemoError(
      "Could not reach the demo. Try again.",
      "network_error",
    );
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    throw new DemoError(
      data?.error ?? "The demo API is unavailable. Try again.",
      data?.code ?? "demo_unavailable",
    );
  }
  return data;
}

export function storedSession(): string | undefined {
  try {
    return sessionStorage.getItem(key) ?? undefined;
  } catch {
    return undefined;
  }
}

export async function openSession(role: DemoRole) {
  const view = await request<FujairahView & { sessionId: string }>(
    "/sessions",
    role,
    undefined,
    { method: "POST" },
  );
  try {
    sessionStorage.setItem(key, view.sessionId);
  } catch {}
  return view;
}

export function readSession(
  role: DemoRole,
  sessionId: string,
  signal?: AbortSignal,
) {
  return request<FujairahView>("/session", role, sessionId, { signal });
}

export function applyAction(
  role: DemoRole,
  sessionId: string,
  version: number,
  action: Action,
) {
  const headers = {
    "Content-Type": "application/json",
    ...(action.simulate ? { "X-Fujairah-Simulate": "due" } : {}),
  };
  const body = JSON.stringify({
    type: action.type,
    propertyId: action.propertyId,
    payload: action.payload ?? {},
    expectedVersion: version,
    idempotencyKey: crypto.randomUUID(),
  });
  const send = () =>
    request<FujairahView>("/actions", role, sessionId, {
      method: "POST",
      headers,
      body,
    });
  return send().catch((error) => {
    if (error instanceof DemoError && error.code === "network_error")
      return send();
    throw error;
  });
}

export function exportSession(role: DemoRole, sessionId: string) {
  return request<object>("/session?export=viewer", role, sessionId);
}

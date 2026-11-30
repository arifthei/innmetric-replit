import { demoAdapters, type Adapters } from "#src/adapters";
import {
  contractVersion,
  fields,
  FujairahError,
  type ActionEnvelope,
  type Actor,
  type FujairahModule,
  type JsonValue,
  type Property,
  type Session,
} from "#src/contracts";
import { enrollmentActions } from "#src/enrollment";
import { exportFujairah } from "#src/export";
import { measurementModule } from "#src/measurement";
import { pilotModule } from "#src/pilot";
import { poolModule } from "#src/pool";

export { demoRoles } from "#src/adapters";
export { exportFujairah };
export { createFujairahHandler } from "#src/http";
export { contractVersion, FujairahError, choice, fields } from "#src/contracts";
export type * from "#src/contracts";
export type * from "#src/adapters";

const propertyPattern = /^hotel-[a-z0-9]+(?:-[a-z0-9]+)*$/;
const requestKeyPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const maxActions = 512;

export function isRequestKey(value: unknown): value is string {
  return typeof value === "string" && requestKeyPattern.test(value);
}

export function parseAction(raw: unknown): ActionEnvelope {
  const { type, propertyId, expectedVersion, idempotencyKey, payload } = fields(
    raw,
    ["type", "propertyId", "expectedVersion", "idempotencyKey", "payload"],
  );
  if (
    typeof type !== "string" ||
    !/^[a-z][a-z0-9_]*\.[a-z][a-z0-9_]*$/.test(type) ||
    (propertyId !== null &&
      (typeof propertyId !== "string" ||
        propertyId.length > 48 ||
        !propertyPattern.test(propertyId))) ||
    typeof expectedVersion !== "number" ||
    !Number.isSafeInteger(expectedVersion) ||
    expectedVersion < 0 ||
    !isRequestKey(idempotencyKey)
  ) {
    throw new FujairahError(400, "invalid_action", "Invalid action envelope.");
  }
  return { type, propertyId, expectedVersion, idempotencyKey, payload };
}

function canView(actor: Actor, propertyId: string): boolean {
  return actor.propertyIds === "all" || actor.propertyIds.includes(propertyId);
}

function canViewProgramme(actor: Actor): boolean {
  return actor.role === "operator" || actor.role === "department";
}

function requireSynthetic(actor: Actor) {
  if (actor.dataMode !== "synthetic") {
    throw new FujairahError(
      403,
      "forbidden",
      "This demo accepts only synthetic access.",
    );
  }
}

function scopedProperty(
  session: Session,
  actor: Actor,
  propertyId: string,
): Property {
  const property = session.properties.find((item) => item.id === propertyId);
  if (!property || !canView(actor, propertyId)) {
    throw new FujairahError(
      404,
      "property_not_found",
      "Demo property not found.",
    );
  }
  return property;
}

export function createRuntime({
  adapters = demoAdapters,
  modules = [],
}: {
  adapters?: Adapters;
  modules?: readonly FujairahModule[];
} = {}) {
  const actions = new Map<string, FujairahModule>();
  const moduleIds = new Set<string>();
  for (const extension of modules) {
    if (
      !/^[a-z][a-z0-9_]*$/.test(extension.id) ||
      moduleIds.has(extension.id)
    ) {
      throw new Error("Duplicate or invalid Fujairah module ID.");
    }
    moduleIds.add(extension.id);
    for (const type of Object.keys(extension.actions)) {
      if (
        !/^[a-z][a-z0-9_]*\.[a-z][a-z0-9_]*$/.test(type) ||
        actions.has(type) ||
        Object.hasOwn(enrollmentActions, type)
      ) {
        throw new Error("Duplicate or invalid Fujairah module action.");
      }
      actions.set(type, extension);
    }
  }

  function createSession(): Session {
    return {
      contractVersion,
      dataMode: "synthetic",
      clockOffsetMs: 0,
      version: 0,
      properties: adapters.data.listProperties().map((seed) => ({
        ...seed,
        track: null,
        introduction: { status: "not_requested" },
      })),
      extensions: {},
      events: [],
      replay: {},
    };
  }

  function auditEvent(
    session: Session,
    propertyId: string | null,
    sequence: number,
  ) {
    return session.events.find(
      (event) => event.sequence === sequence && event.propertyId === propertyId,
    );
  }

  function applyAction(
    session: Session,
    actor: Actor,
    raw: unknown,
    at: string,
  ): Session {
    requireSynthetic(actor);
    const action = parseAction(raw);
    const property =
      action.propertyId === null
        ? null
        : scopedProperty(session, actor, action.propertyId);
    if (property?.majorChain) {
      throw new FujairahError(
        409,
        "property_exempt",
        "Major-chain properties are outside this demo cohort.",
      );
    }

    const enrollment = Object.hasOwn(enrollmentActions, action.type)
      ? enrollmentActions[action.type as keyof typeof enrollmentActions]
      : undefined;
    const extension = actions.get(action.type);
    if (!enrollment && !extension) {
      throw new FujairahError(
        400,
        "unknown_action",
        "Unknown Fujairah demo action.",
      );
    }
    if (
      property === null &&
      extension?.scope === "programme" &&
      !canViewProgramme(actor)
    ) {
      throw new FujairahError(
        403,
        "forbidden",
        "The selected role cannot take this action.",
      );
    }
    const prepared =
      property === null
        ? extension?.scope === "programme" && {
            kind: "programme" as const,
            extension,
            action: extension.actions[action.type](action.payload),
          }
        : enrollment
          ? {
              kind: "enrollment" as const,
              property,
              action: enrollment(action.payload),
            }
          : extension?.scope === "property" && {
              kind: "property" as const,
              extension,
              property,
              action: extension.actions[action.type](action.payload),
            };
    if (!prepared) {
      throw new FujairahError(
        400,
        "invalid_scope",
        "This action requires a different scope.",
      );
    }

    const fingerprint = JSON.stringify([
      actor.id,
      actor.role,
      action.type,
      action.propertyId,
      action.expectedVersion,
      prepared.action.payload,
    ]);
    if (Object.hasOwn(session.replay, action.idempotencyKey)) {
      if (session.replay[action.idempotencyKey] !== fingerprint) {
        throw new FujairahError(
          409,
          "idempotency_conflict",
          "This action key has already been used.",
        );
      }
      return session;
    }
    if (action.expectedVersion !== session.version) {
      throw new FujairahError(
        409,
        "version_conflict",
        "Refresh the demo and try again.",
      );
    }
    if (session.version >= maxActions) {
      throw new FujairahError(
        409,
        "session_full",
        "Start a new demo session to continue.",
      );
    }

    const version = session.version + 1;
    let nextProperties = session.properties;
    let extensions = session.extensions;
    let result: { reason: string; evidenceRefs?: readonly string[] };
    if (prepared.kind === "enrollment") {
      const updated = prepared.action.apply(
        prepared.property,
        actor,
        at,
        adapters.documents,
      );
      if (
        updated.property.track !== null &&
        updated.property.track !== prepared.property.track
      ) {
        for (const extension of modules) {
          if (extension.scope !== "property") continue;
          extension.validateTrackChange?.(
            {
              actor,
              property: prepared.property,
              at,
              version,
              data:
                session.extensions[extension.id]?.[prepared.property.id] ??
                null,
              documents: adapters.documents,
              extensionData: (id) =>
                session.extensions[id]?.[prepared.property.id] ?? null,
              auditEvent: (sequence) =>
                auditEvent(session, prepared.property.id, sequence),
            },
            updated.property.track,
          );
        }
      }
      nextProperties = session.properties.map((item) =>
        item.id === action.propertyId ? updated.property : item,
      );
      result = updated;
    } else {
      const { extension } = prepared;
      const key = action.propertyId ?? "programme";
      const context = {
        actor,
        at,
        version,
        data: session.extensions[extension.id]?.[key] ?? null,
        extensionData: (id: string) => session.extensions[id]?.[key] ?? null,
        auditEvent: (sequence: number) =>
          auditEvent(session, action.propertyId, sequence),
        documents: adapters.documents,
      };
      const updated =
        prepared.kind === "programme"
          ? prepared.action.apply({ ...context, property: null })
          : prepared.action.apply({ ...context, property: prepared.property });
      extensions = {
        ...extensions,
        [extension.id]: { ...extensions[extension.id], [key]: updated.data },
      };
      result = updated;
    }

    return {
      ...session,
      version,
      properties: nextProperties,
      extensions,
      events: [
        ...session.events,
        {
          sequence: version,
          actorId: actor.id,
          actorRole: actor.role,
          propertyId: action.propertyId,
          action: action.type,
          entityVersion: version,
          at,
          reason: result.reason,
          evidenceRefs: result.evidenceRefs ?? [],
        },
      ],
      replay: { ...session.replay, [action.idempotencyKey]: fingerprint },
    };
  }

  function project(session: Session, actor: Actor, propertyId?: string) {
    requireSynthetic(actor);
    const properties =
      propertyId === undefined
        ? session.properties.filter((item) => canView(actor, item.id))
        : [scopedProperty(session, actor, propertyId)];
    const showProgramme = propertyId === undefined && canViewProgramme(actor);
    const programme: [string, JsonValue][] = [];
    if (showProgramme) {
      for (const extension of modules) {
        if (extension.scope !== "programme") continue;
        const view = extension.project?.({
          actor,
          property: null,
          data: session.extensions[extension.id]?.programme ?? null,
          extensionData: (id) => session.extensions[id]?.programme ?? null,
          auditEvent: (sequence) => auditEvent(session, null, sequence),
        });
        if (view !== undefined) programme.push([extension.id, view]);
      }
    }
    const programmeView = Object.fromEntries(programme);
    const propertyViews = properties.map((property) => {
      const visible: [string, JsonValue][] = [];
      for (const extension of modules) {
        if (extension.scope !== "property") continue;
        const view = extension.project?.({
          actor,
          property,
          data: session.extensions[extension.id]?.[property.id] ?? null,
          extensionData: (id) => session.extensions[id]?.[property.id] ?? null,
          auditEvent: (sequence) => auditEvent(session, property.id, sequence),
        });
        if (view !== undefined) visible.push([extension.id, view]);
      }
      return { ...property, extensions: Object.fromEntries(visible) };
    });
    const viewsById = new Map(
      propertyViews.map((property) => [property.id, property.extensions]),
    );
    const events = session.events.flatMap((event) => {
      const visible =
        event.propertyId === null
          ? showProgramme
            ? programmeView
            : undefined
          : viewsById.get(event.propertyId);
      if (!visible) return [];
      const extension = actions.get(event.action);
      if (!extension)
        return Object.hasOwn(enrollmentActions, event.action) ? [event] : [];
      if (!Object.hasOwn(visible, extension.id)) return [];
      return actor.role === "hotel"
        ? [{ ...event, reason: "Module action recorded.", evidenceRefs: [] }]
        : [event];
    });
    return {
      contractVersion,
      dataMode: session.dataMode,
      version: session.version,
      viewer: { id: actor.id, role: actor.role },
      programme: programmeView,
      properties: propertyViews,
      events,
    };
  }

  return { adapters, createSession, applyAction, project };
}

export const runtime = createRuntime({
  modules: [pilotModule, measurementModule, poolModule],
});

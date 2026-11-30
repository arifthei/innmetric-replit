export const contractVersion = 1;

export type JsonValue =
  | null
  | boolean
  | number
  | string
  | readonly JsonValue[]
  | { readonly [key: string]: JsonValue };

export type Role = "operator" | "department" | "hotel";
export type Track = "service" | "meeting";
export type MeetingStatus =
  "not_requested" | "requested" | "introduced" | "scheduled" | "held";
export type ParticipantRole =
  | "owner"
  | "general_manager"
  | "commercial_director"
  | "department_liaison"
  | "innmetric_operator";
export type MeetingTopic = "booking" | "distribution" | "collaboration";
export type Learning =
  "process_exchange" | "distribution_practice" | "service_gap";
export type FollowUp = "share_summary" | "discuss_service" | "none";
export type Outcome =
  "service_interest" | "knowledge_exchange" | "declined_service";

export interface PropertySeed {
  readonly id: string;
  readonly name: string;
  readonly roomCount: number;
  readonly segment: "hotel" | "resort";
  readonly majorChain: boolean;
}

export interface Property extends PropertySeed {
  track: Track | null;
  introduction: {
    status: MeetingStatus;
    supportRef?: string;
    scheduledAt?: string;
    heldAt?: string;
    participantRoles?: readonly ParticipantRole[];
    topics?: readonly MeetingTopic[];
    learnings?: readonly Learning[];
    followUp?: FollowUp;
    outcome?: Outcome;
  };
}

export interface Actor {
  readonly id: string;
  readonly role: Role;
  readonly propertyIds: "all" | readonly string[];
  readonly dataMode: "synthetic";
}

export interface AuditEvent {
  readonly sequence: number;
  readonly actorId: string;
  readonly actorRole: Role;
  readonly propertyId: string | null;
  readonly action: string;
  readonly entityVersion: number;
  readonly at: string;
  readonly reason: string;
  readonly evidenceRefs: readonly string[];
}

export interface Session {
  readonly clockOffsetMs?: number;
  readonly contractVersion: typeof contractVersion;
  readonly dataMode: "synthetic";
  readonly version: number;
  readonly properties: readonly Property[];
  readonly extensions: Readonly<
    Record<string, Readonly<Record<string, JsonValue>>>
  >;
  readonly events: readonly AuditEvent[];
  readonly replay: Readonly<Record<string, string>>;
}

export interface ActionEnvelope {
  readonly type: string;
  readonly propertyId: string | null;
  readonly expectedVersion: number;
  readonly idempotencyKey: string;
  readonly payload: unknown;
}

export interface DocumentAdapter {
  departmentSupport(propertyId: string): string | null;
}

export interface DomainContext<ScopeProperty> {
  readonly actor: Actor;
  readonly at: string;
  readonly version: number;
  readonly property: ScopeProperty;
  readonly data: JsonValue;
  readonly extensionData: (id: string) => JsonValue;
  readonly auditEvent: (sequence: number) => AuditEvent | undefined;
  readonly documents: DocumentAdapter;
}

export interface ModuleResult {
  readonly data: JsonValue;
  readonly reason: string;
  readonly evidenceRefs?: readonly string[];
}

export interface PreparedAction<ScopeProperty> {
  readonly payload: JsonValue;
  apply(context: DomainContext<ScopeProperty>): ModuleResult;
}

interface ScopedModule<ScopeProperty> {
  readonly id: string;
  readonly actions: Readonly<
    Record<string, (payload: unknown) => PreparedAction<ScopeProperty>>
  >;
  project?(context: {
    readonly actor: Actor;
    readonly property: ScopeProperty;
    readonly data: JsonValue;
    readonly extensionData: (id: string) => JsonValue;
    readonly auditEvent: DomainContext<ScopeProperty>["auditEvent"];
  }): JsonValue | undefined;
}

export type FujairahModule =
  | (ScopedModule<Readonly<Property>> & {
      readonly scope: "property";
      validateTrackChange?(
        context: DomainContext<Readonly<Property>>,
        next: Track,
      ): void;
    })
  | (ScopedModule<null> & { readonly scope: "programme" });

export class FujairahError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function fields(
  value: unknown,
  keys: readonly string[],
): Record<string, unknown> {
  if (
    typeof value !== "object" ||
    value === null ||
    Array.isArray(value) ||
    Object.keys(value).length !== keys.length ||
    !keys.every((key) => Object.hasOwn(value, key))
  ) {
    throw new FujairahError(
      400,
      "invalid_payload",
      "Unexpected action fields.",
    );
  }
  return value as Record<string, unknown>;
}

export function choice<T extends string>(
  value: unknown,
  choices: readonly T[],
): T {
  if (typeof value !== "string" || !choices.includes(value as T)) {
    throw new FujairahError(
      400,
      "invalid_payload",
      "Choose a supported value.",
    );
  }
  return value as T;
}

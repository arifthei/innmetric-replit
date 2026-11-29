import type { Actor, DocumentAdapter, PropertySeed } from "#src/contracts";

export interface IdentityInput {
  readonly sessionId?: string;
  readonly roleHint?: string;
  readonly authorization?: string;
}

export interface AuthAdapter {
  resolve(input: IdentityInput): Actor | null;
}

export interface DataAdapter {
  listProperties(): readonly PropertySeed[];
}

export interface BillingAdapter {
  preview(input: {
    readonly amountMinor: number;
    readonly currency: "AED" | "USD";
  }): {
    readonly amountMinor: number;
    readonly currency: "AED" | "USD";
    readonly status: "simulated";
  };
}

export interface NotificationAdapter {
  send(input: { readonly propertyId: string; readonly template: string }): void;
}

export interface Adapters {
  readonly auth: AuthAdapter;
  readonly data: DataAdapter;
  readonly documents: DocumentAdapter;
  readonly billing: BillingAdapter;
  readonly notifications: NotificationAdapter;
}

const properties: readonly PropertySeed[] = [
  {
    id: "hotel-dune",
    name: "Demo Dune Hotel",
    roomCount: 72,
    segment: "hotel",
    majorChain: false,
  },
  {
    id: "hotel-cove",
    name: "Demo Cove Resort",
    roomCount: 104,
    segment: "resort",
    majorChain: false,
  },
  {
    id: "hotel-atlas",
    name: "Demo Atlas Chain Hotel",
    roomCount: 180,
    segment: "hotel",
    majorChain: true,
  },
];

export const demoRoles = [
  "operator",
  "department",
  "hotel-dune",
  "hotel-cove",
] as const;

export const demoAdapters: Adapters = {
  auth: {
    resolve({ roleHint = "operator" }) {
      switch (roleHint) {
        case "operator":
        case "department":
          return {
            id: roleHint,
            role: roleHint,
            dataMode: "synthetic",
            propertyIds: "all",
          };
        case "hotel-dune":
        case "hotel-cove":
          return {
            id: roleHint,
            role: "hotel",
            dataMode: "synthetic",
            propertyIds: [roleHint],
          };
        default:
          return null;
      }
    },
  },
  data: {
    listProperties: () => properties.map((property) => ({ ...property })),
  },
  documents: {
    departmentSupport: (id) =>
      properties.some((property) => property.id === id && !property.majorChain)
        ? `demo-support-${id}`
        : null,
  },
  billing: { preview: (input) => ({ ...input, status: "simulated" }) },
  notifications: { send: () => undefined },
};

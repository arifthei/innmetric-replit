export const subscriptionBands = [
  { minRooms: 1, maxRooms: 49, label: '1 to 49 rooms', monthlyMinor: 201600 },
  { minRooms: 50, maxRooms: 149, label: '50 to 149 rooms', monthlyMinor: 304500 },
  { minRooms: 150, maxRooms: 300, label: '150 to 300 rooms', monthlyMinor: 458700 },
  { minRooms: 301, maxRooms: Infinity, label: 'more than 300 rooms', monthlyMinor: 642300 },
] as const;

export const serviceOptions = {
  free: 'Free / no paid service',
  subscription: 'Subscription only',
  revOps: 'RevOps only',
  both: 'Subscription and RevOps',
};

export const evidenceOptions = {
  none: 'No evidence to support the gain',
  pending: 'Hotel finance reconciled the gain; independent review pending',
  verified: 'Independently verified under the proposed protocol',
};

export interface Scenario {
  rooms: number;
  service: keyof typeof serviceOptions;
  gainMinor: number | null;
  gainDuringFreePeriod: boolean;
  dataPermission: boolean;
  evidence: keyof typeof evidenceOptions;
  subscriptionClearedMinor: number;
  revOpsClearedMinor: number;
}

export const exampleScenario: Scenario = {
  rooms: 100,
  service: 'both',
  gainMinor: 3300000,
  gainDuringFreePeriod: false,
  dataPermission: true,
  evidence: 'verified',
  subscriptionClearedMinor: 304500,
  revOpsClearedMinor: 330000,
};

export const subscriptionFundPercent = 10;
export const revOpsFundPercent = 50;
export const revOpsFeePercent = 10;

export function formatAed(minor: number) {
  return `AED ${new Intl.NumberFormat('en-AE', {
    minimumFractionDigits: minor % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(minor / 100)}`;
}

export const subscriptionPriceText = `Monthly subscription fees excluding VAT: ${subscriptionBands.map(({ label, monthlyMinor }) => `${formatAed(monthlyMinor)} for ${label}`).join('; ')}.`;

export function subscriptionPrice(rooms: number) {
  if (!Number.isSafeInteger(rooms)) return 0;
  return subscriptionBands.find(({ minRooms, maxRooms }) => rooms >= minRooms && rooms <= maxRooms)?.monthlyMinor ?? 0;
}

export function acceptedServices(service: Scenario['service']) {
  return {
    subscription: service === 'subscription' || service === 'both',
    revOps: service === 'revOps' || service === 'both',
  };
}

export function allocateFund(subscriptionClearedMinor: number, revOpsClearedMinor: number) {
  const positiveMinor = (minor: number) => Number.isSafeInteger(minor) ? Math.max(0, minor) : 0;
  const subscriptionAllocationMinor = Math.round(positiveMinor(subscriptionClearedMinor) / (100 / subscriptionFundPercent));
  const revOpsAllocationMinor = Math.round(positiveMinor(revOpsClearedMinor) / (100 / revOpsFundPercent));
  return { subscriptionAllocationMinor, revOpsAllocationMinor, totalAllocationMinor: subscriptionAllocationMinor + revOpsAllocationMinor };
}

export function calculateScenario(input: Scenario) {
  const services = acceptedServices(input.service);
  const subscriptionFeeMinor = services.subscription ? subscriptionPrice(input.rooms) : 0;
  const gainMinor = input.gainMinor !== null && Number.isSafeInteger(input.gainMinor) ? input.gainMinor : null;
  const hasEligibleGain = services.revOps && input.dataPermission && !input.gainDuringFreePeriod && input.evidence === 'verified' && gainMinor !== null && gainMinor > 0;
  const revOpsFeeMinor = hasEligibleGain ? Math.round(gainMinor / (100 / revOpsFeePercent)) : 0;
  const cleared = (receipt: number, fee: number) => Number.isSafeInteger(receipt) ? Math.min(fee, Math.max(0, receipt)) : 0;
  const subscriptionClearedMinor = cleared(input.subscriptionClearedMinor, subscriptionFeeMinor);
  const revOpsClearedMinor = cleared(input.revOpsClearedMinor, revOpsFeeMinor);
  return {
    gainMinor,
    subscriptionFeeMinor,
    revOpsFeeMinor,
    subscriptionClearedMinor,
    revOpsClearedMinor,
    ...allocateFund(subscriptionClearedMinor, revOpsClearedMinor),
  };
}

export const workedCases = [
  { label: 'Free participation', scenario: { ...exampleScenario, service: 'free' } },
  { label: 'Subscription only, even if room revenue rises', scenario: { ...exampleScenario, service: 'subscription' } },
  { label: 'RevOps only, paid in full', scenario: { ...exampleScenario, service: 'revOps' } },
  { label: 'Both fees paid in full', scenario: exampleScenario },
  { label: 'Both services, RevOps unpaid', scenario: { ...exampleScenario, revOpsClearedMinor: 0 } },
  { label: 'Both services, RevOps partly paid', scenario: { ...exampleScenario, revOpsClearedMinor: 50000 } },
] satisfies { label: string; scenario: Scenario }[];

const approvedExample = calculateScenario(exampleScenario);
export const approvedExampleText = `If a 100-room hotel signs for both services and independent review verifies an eligible gain of ${formatAed(exampleScenario.gainMinor ?? 0)}, the illustrative RevOps fee is ${formatAed(approvedExample.revOpsFeeMinor)}. If both fees clear in full, the hotel pays ${formatAed(approvedExample.subscriptionClearedMinor + approvedExample.revOpsClearedMinor)} excluding VAT, including ${formatAed(approvedExample.totalAllocationMinor)} that InnMetric records for the fund. This assumes hypothetical approvals, not an invoice or a cash transfer.`;

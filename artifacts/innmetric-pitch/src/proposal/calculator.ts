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
  none: 'Unavailable: no fair baseline or no data shared',
  indicative: 'Indicative: the window, comparison or 95% reconciliation condition is not met',
  evidenced: 'Evidenced: hotel finance signed, exceptions were reviewed and no independent review applies',
  pending: 'Evidenced: hotel finance signed; required independent review pending',
  verified: 'Independently verified: hotel finance signed and the agreed reviewer reproduced the claim',
};

export interface Scenario {
  rooms: number;
  service: keyof typeof serviceOptions;
  monthlyGainsMinor: [number | null, number | null, number | null];
  gainDuringFreePeriod: boolean;
  dataPermission: boolean;
  quarterClosed: boolean;
  evidence: keyof typeof evidenceOptions;
  priorGainMinor: number;
  priorAssessedMinor: number;
  priorOnboardingCreditMinor: number;
  subscriptionClearedMinor: number;
  onboardingClearedMinor: number;
  revOpsClearedMinor: number;
}

export const exampleScenario: Scenario = {
  rooms: 100,
  service: 'both',
  monthlyGainsMinor: [3300000, 0, 0],
  gainDuringFreePeriod: false,
  dataPermission: true,
  quarterClosed: true,
  evidence: 'verified',
  priorGainMinor: 0,
  priorAssessedMinor: 0,
  priorOnboardingCreditMinor: 0,
  subscriptionClearedMinor: 304500,
  onboardingClearedMinor: 0,
  revOpsClearedMinor: 330000,
};

export const fundPercent = 10;
export const revOpsFeePercent = 10;
export const onboardingPercent = 50;
export const minimumRevOpsOnlyMonths = 3;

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
    onboarding: service === 'revOps',
  };
}

const positiveMinor = (minor: number) => Number.isSafeInteger(minor) ? Math.max(0, minor) : 0;
const percentOf = (minor: number, percent: number) => Math.round(minor / (100 / percent));

export function allocateFund(subscriptionClearedMinor: number, onboardingClearedMinor: number, revOpsClearedMinor: number) {
  const allocation = (minor: number) => percentOf(positiveMinor(minor), fundPercent);
  const subscriptionAllocationMinor = allocation(subscriptionClearedMinor);
  const onboardingAllocationMinor = allocation(onboardingClearedMinor);
  const revOpsAllocationMinor = allocation(revOpsClearedMinor);
  return { subscriptionAllocationMinor, onboardingAllocationMinor, revOpsAllocationMinor, totalAllocationMinor: subscriptionAllocationMinor + onboardingAllocationMinor + revOpsAllocationMinor };
}

export function calculateScenario(input: Scenario) {
  const services = acceptedServices(input.service);
  const monthlyPrice = subscriptionPrice(input.rooms);
  const subscriptionFeeMinor = services.subscription ? monthlyPrice : 0;
  const onboardingFeeMinor = services.onboarding ? percentOf(monthlyPrice, onboardingPercent) : 0;
  const cleared = (receipt: number, fee: number) => Math.min(fee, positiveMinor(receipt));
  const onboardingClearedMinor = cleared(input.onboardingClearedMinor, onboardingFeeMinor);
  const quarterGain = input.monthlyGainsMinor.reduce<number>((sum, gain) => sum + (gain ?? NaN), 0);
  const gainMinor = input.monthlyGainsMinor.every(Number.isSafeInteger) && Number.isSafeInteger(quarterGain) ? quarterGain : null;
  const totalGain = (gainMinor ?? NaN) + input.priorGainMinor;
  const cumulativeGainMinor = Number.isSafeInteger(input.priorGainMinor) && Number.isSafeInteger(totalGain) ? totalGain : null;
  const evidenceEligible = input.evidence === 'evidenced' || input.evidence === 'verified';
  const canAssess = services.revOps && input.dataPermission && !input.gainDuringFreePeriod && input.quarterClosed && evidenceEligible && cumulativeGainMinor !== null;
  const difference = canAssess ? percentOf(Math.max(0, cumulativeGainMinor), revOpsFeePercent) - positiveMinor(input.priorAssessedMinor) : 0;
  const revOpsFeeMinor = Math.max(0, difference);
  const revOpsOverassessmentMinor = Math.max(0, -difference);
  const unusedOnboardingMinor = Math.max(0, onboardingClearedMinor - positiveMinor(input.priorOnboardingCreditMinor));
  const onboardingCreditMinor = Math.min(revOpsFeeMinor, unusedOnboardingMinor);
  const revOpsBalanceMinor = revOpsFeeMinor - onboardingCreditMinor;
  const subscriptionClearedMinor = cleared(input.subscriptionClearedMinor, subscriptionFeeMinor);
  const revOpsClearedMinor = cleared(input.revOpsClearedMinor, revOpsBalanceMinor);
  return {
    gainMinor,
    cumulativeGainMinor,
    subscriptionFeeMinor,
    onboardingFeeMinor,
    onboardingCreditMinor,
    onboardingClearedMinor,
    revOpsFeeMinor,
    revOpsOverassessmentMinor,
    revOpsBalanceMinor,
    subscriptionClearedMinor,
    revOpsClearedMinor,
    ...allocateFund(subscriptionClearedMinor, onboardingClearedMinor, revOpsClearedMinor),
  };
}

export const workedCases = [
  { label: 'Free participation', scenario: { ...exampleScenario, service: 'free' } },
  { label: 'Subscription only, even if room revenue rises', scenario: { ...exampleScenario, service: 'subscription' } },
  { label: 'RevOps only, onboarding and net fee cleared', scenario: { ...exampleScenario, service: 'revOps', onboardingClearedMinor: 152250, revOpsClearedMinor: 177750 } },
  { label: 'RevOps only, onboarding cleared and no gain', scenario: { ...exampleScenario, service: 'revOps', onboardingClearedMinor: 152250, monthlyGainsMinor: [0, 0, 0] } },
  { label: 'Both fees paid in full', scenario: exampleScenario },
  { label: 'Both services, RevOps unpaid', scenario: { ...exampleScenario, revOpsClearedMinor: 0 } },
  { label: 'Both services, RevOps partly paid', scenario: { ...exampleScenario, revOpsClearedMinor: 50000 } },
] satisfies { label: string; scenario: Scenario }[];

const approvedExample = calculateScenario(exampleScenario);
export const approvedExampleText = `A 100-room hotel chooses both services. In one quarter its independently verified attributable gain is ${formatAed(approvedExample.gainMinor ?? 0)}. After hotel finance signs and the reviewer reproduces the claim, the RevOps fee is ${formatAed(approvedExample.revOpsFeeMinor)}, leaving ${formatAed((approvedExample.gainMinor ?? 0) - approvedExample.revOpsFeeMinor)} of the gain after that fee alone. If the fee and one month’s ${formatAed(approvedExample.subscriptionFeeMinor)} subscription both clear, the hotel has paid ${formatAed(approvedExample.subscriptionClearedMinor + approvedExample.revOpsClearedMinor)} excluding VAT. As each payment clears, InnMetric records ${formatAed(approvedExample.subscriptionAllocationMinor)} from subscription and ${formatAed(approvedExample.revOpsAllocationMinor)} from RevOps. The total ledger allocation is ${formatAed(approvedExample.totalAllocationMinor)}, not cash transferred. This illustration assumes hypothetical approvals and is not an invoice.`;

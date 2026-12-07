export const programmeDays = 45;

export interface ProgrammePhase {
  id: 'launch' | 'delivery' | 'readout';
  days: string;
  startDay: number;
  endDay: number;
  title: string;
  summary: string;
  decisionPoint: string;
}

export const programmePhases: ProgrammePhase[] = [
  {
    id: 'launch',
    days: 'Days 1 to 5',
    startDay: 1,
    endDay: 5,
    title: 'Introductions and outreach start',
    summary: 'Agree introductions and permissions with the Department and begin wide outreach across Fujairah hotels with no pre-announced quota.',
    decisionPoint: 'Department agrees Day 1 start, launch timetable and initial outreach priorities.',
  },
  {
    id: 'delivery',
    days: 'Days 6 to 35',
    startDay: 6,
    endDay: 35,
    title: 'Outreach, demos and permissioned work',
    summary: 'Continue outreach, offer demos and introductory reports plus permissioned deeper work where capacity allows. A hotel needing no repairs may still receive a short review.',
    decisionPoint: 'Working review: Department may suggest priorities and hotel focus areas.',
  },
  {
    id: 'readout',
    days: 'Days 36 to 45',
    startDay: 36,
    endDay: 45,
    title: 'Reports and management readout',
    summary: 'Complete available reports and give management the aggregate readout and outstanding actions before the common free commitment closes on Day 45.',
    decisionPoint: 'Day 45 readout: Department decides next steps for the sector.',
  },
];

export interface LateJoinerWindow {
  programmeStartDay: number;
  programmeEndDay: number;
  joinDay: number;
  remainingFreeDays: number;
  resetsClock: false;
  autoPaidService: false;
  phase: string;
  expectedScope: string;
}

// Day 1 is the Department's agreed operational start. Day 45 closes InnMetric's common free labour commitment.
// A late hotel introduction never resets the 45-day clock and never starts paid service automatically.
export function lateJoinerWindow(rawJoinDay: number): LateJoinerWindow {
  const joinDay = Number.isFinite(rawJoinDay) ? Math.max(1, Math.floor(rawJoinDay)) : 1;
  const remainingFreeDays = joinDay <= programmeDays ? programmeDays - joinDay + 1 : 0;
  const matched = programmePhases.find((p) => joinDay >= p.startDay && joinDay <= p.endDay);
  const phase = matched ? `${matched.days} (${matched.title})` : 'After Day 45 close';
  let expectedScope: string;
  if (joinDay <= 15) {
    expectedScope = 'Introductory report, demo and permissioned deeper work where capacity allows before Day 45.';
  } else if (joinDay <= 35) {
    expectedScope = 'Introductory report, demo and targeted permissioned checks within the remaining free days.';
  } else if (joinDay <= programmeDays) {
    expectedScope = 'Short introductory review where feasible and inclusion in the Day 45 aggregate readout.';
  } else {
    expectedScope = 'The common 45-day free window has closed; any engagement requires a separate agreement.';
  }
  return {
    programmeStartDay: 1,
    programmeEndDay: programmeDays,
    joinDay,
    remainingFreeDays,
    resetsClock: false,
    autoPaidService: false,
    phase,
    expectedScope,
  };
}

export interface PostPilotMilestone {
  step: string;
  timing: string;
  status: string;
  detail: string;
}

export const postPilotMilestones: PostPilotMilestone[] = [
  {
    step: 'Separate written choice of service',
    timing: 'After Day 45 (hotel choice)',
    status: 'Conditional on written hotel acceptance',
    detail: 'No automatic conversion. Each hotel chooses subscription only, optional RevOps only, both or neither.',
  },
  {
    step: 'First eligible paid month and partial-month policy',
    timing: 'Confirmed before paid start',
    status: 'Subject to agreement',
    detail: 'First eligible paid month, partial-month rules and performance invoice trigger remain conditional until confirmed.',
  },
  {
    step: 'Proposed RevOps revenue-claim window',
    timing: 'At least 3 complete post-repair months',
    status: 'Proposed protocol',
    detail: 'Uses same-season baselines, guardrails and a proposed 95% finance reconciliation threshold. Early Day 45 observations cannot become final financial results.',
  },
  {
    step: 'Independent approval timing and paid closeout',
    timing: 'Six-month follow-up and 9 to 10 month horizon to confirm',
    status: 'Requires founder confirmation',
    detail: 'Independent review timing, continuing-hotel follow-up and paid closeout remain conditional for hotels that continue after Day 45.',
  },
];

// Legacy exports retained for PilotScenario.tsx compatibility while package 2 updates separately.
export const pilotHotels = 10;
export const proposedWaveSize = 5;
export const serviceDays = 45;
export const postRepairDays = 28;
export const pilotDefaults = {
  reconciliation: 95,
  liaisonHours: 30,
  hotelsPerWave: proposedWaveSize,
  spacingWeeks: 18,
  repairDay: 20,
};

export function pilotSchedule({ hotelsPerWave, spacingWeeks, repairDay }: Pick<typeof pilotDefaults, 'hotelsPerWave' | 'spacingWeeks' | 'repairDay'>) {
  const rows = wavePlan(spacingWeeks, repairDay, hotelsPerWave);
  const { serviceClose, recordsDue } = rows[rows.length - 1];
  return { rows, waves: rows.length, serviceClose, recordsDue };
}

export function wavePlan(spacingWeeks: number, repairDay: number, hotelsPerWave = proposedWaveSize) {
  const waveCount = Math.ceil(pilotHotels / hotelsPerWave);
  return Array.from({ length: waveCount }, (_, index) => {
    const start = 1 + index * spacingWeeks * 7;
    const serviceClose = start + serviceDays - 1;
    const observationEnd = start + repairDay - 1 + postRepairDays;
    const recordsDue = Math.max(serviceClose, observationEnd) + 7;
    return { number: index + 1, start, serviceClose, observationEnd, recordsDue };
  });
}

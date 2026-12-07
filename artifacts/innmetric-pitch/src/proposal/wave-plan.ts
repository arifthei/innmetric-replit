export const programmeDays = 45;

export interface ProgrammePhase {
  id: 'go-ahead' | 'outreach' | 'short-reviews' | 'deeper-work' | 'readout';
  days: string;
  startDay: number;
  endDay: number;
  title: string;
  summary: string;
  decisionPoint: string;
}

export const deepWorkCapacity = 4;

export const programmePhases: ProgrammePhase[] = [
  {
    id: 'go-ahead',
    days: 'Day 0',
    startDay: 0,
    endDay: 0,
    title: 'Department go-ahead',
    summary: 'Confirm the start date and name the liaison and finance contact.',
    decisionPoint: 'Department confirms priorities and Day 45 report format with InnMetric.',
  },
  {
    id: 'outreach',
    days: 'Days 1 to 10',
    startDay: 1,
    endDay: 10,
    title: 'Initial introductions and first meetings',
    summary: 'List interested hotels and agree permission templates. The Department can continue introducing hotels after the initial outreach.',
    decisionPoint: 'Hotels decide individually whether to take part.',
  },
  {
    id: 'short-reviews',
    days: 'Days 5 to 35',
    startDay: 5,
    endDay: 35,
    title: 'Short reviews and demos',
    summary: 'Give each hotel met a written review using only public booking paths, rates, availability and listings.',
    decisionPoint: 'Each hotel chooses whether to meet. No quota for short reviews.',
  },
  {
    id: 'deeper-work',
    days: 'Days 10 to 40',
    startDay: 10,
    endDay: 40,
    title: 'Permissioned deeper work',
    summary: 'Establish baselines, make approved reversible changes and retest. Roll back failed changes.',
    decisionPoint: 'The hotel approves every change and controls access.',
  },
  {
    id: 'readout',
    days: 'Day 45',
    startDay: 45,
    endDay: 45,
    title: 'Reports and management readout',
    summary: 'Report recurring faults, completed checks, declines and unavailable cases with reasons, open items and next steps.',
    decisionPoint: 'The Department decides next steps. No paid result is claimed at the readout.',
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
  const active = programmePhases.filter((p) => joinDay >= p.startDay && joinDay <= p.endDay);
  const phase = active.map((p) => p.title).join(' · ') || (remainingFreeDays ? 'Readout preparation' : 'After Day 45 close');
  let expectedScope: string;
  if (joinDay <= 35) {
    expectedScope = 'Introductory report, demo and permissioned deeper work where capacity allows before Day 45.';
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
    detail: 'Agree the first eligible paid month and any partial-month terms before paid work.',
  },
  {
    step: 'Proposed RevOps revenue-claim window',
    timing: 'At least 3 complete post-repair months',
    status: 'Proposed protocol',
    detail: 'Use a fair baseline, guardrails and at least 95% finance reconciliation. Bill every three months on cumulative gain after finance sign-off and any applicable independent review.',
  },
  {
    step: 'First verified result and Department follow-up',
    timing: 'About four and six months after the pilot, respectively',
    status: 'Planning assumptions for confirmation',
    detail: 'Monthly outcome reports for paid hotels. The first verified result depends on comparable months, finance sign-off and any applicable independent review.',
  },
];

export type SectionId = 'roadmap' | 'implementation' | 'timeline' | 'team' | 'commercial' | 'data' | 'measurement' | 'verification' | 'kpis' | 'benefits' | 'questions' | 'calculator';
export interface Card { label?: string; title: string; bullets: string[] }
export interface ProposalTable { title: string; headers: string[]; rows: string[][] }
export interface Section {
  id: SectionId; label: string; group: string; eyebrow: string; title: string; summary: string;
  cards?: Card[]; table?: ProposalTable; note?: string;
}

export const paidService = "After the free pilot and evidence review, recurring billing requires the hotel's separate signed acceptance. Any later performance agreement uses separate fee lines for independently verified cost savings and attributable revenue gain, without double counting.";
export const paidServiceTerms = "Monthly price, rates and AED cap: TBD (InnMetric commercial lead).";
export const supplierFund = "The voluntary pilot collects no funds. In a separately approved phase, InnMetric could contribute a share of its own cleared service and performance fee receipts to approved local supplier work. Hotels pay nothing extra and the Department contributes nothing.";
export const supplierFundTerms = "Fund holder (the Department or a neutral custodian), contribution share and timing: TBD (InnMetric finance and Department finance and legal).";

export const sections: Section[] = [
  {
    id: 'roadmap', label: 'Roadmap', group: 'The programme', eyebrow: 'Decision requested',
    title: 'Which booking failures should Fujairah fix across hotels?',
    summary: "InnMetric proposes a voluntary, fee-free hotel pilot. The Department would contribute AED 0 and is asked to nominate a liaison, agree an eligible scope and introduce willing hotels. Each hotel approves participation, repair and access separately. This proposal is not a government programme or approval.",
    cards: [
      { title: 'Decision at this meeting', bullets: ['Nominate a liaison and agree who can introduce eligible volunteers and review evidence. Authorise Department activity in writing before it begins.', 'Review a sample evidence pack and mobilisation sheet before deciding whether to open intake.'] },
      { title: 'When management would decide', bullets: ['The programme lead proposes a dated mobilisation and intake plan. The Department sponsor reviews the closeout pack after records arrive and any commissioned review is complete.'] },
      { title: 'Resources to confirm', bullets: ['Confirm InnMetric delivery and specialist cover before signature. Department staff time for introductions and review: TBD — confirmed by the Department sponsor.'] },
      { title: 'What Fujairah could do next', bullets: ['Replicate proven booking fixes across eligible properties. Consider supplier work only after a separate funding decision and cleared receipts.'] },
    ],
    note: 'The Department decides whether to open each intake. Each hotel chooses whether to join or buy later service. Dates, capacity and thresholds below are planning assumptions.',
  },
  {
    id: 'implementation', label: 'Implementation Plan', group: 'The programme', eyebrow: 'Pilot delivery',
    title: 'From a broken booking link to a decision across hotels',
    summary: "Record one booking fault from intake through hotel-approved repair, repeat the same journey, keep failed or rolled-back work open, reconcile signed finance evidence and send a redacted decision pack.",
    table: { title: 'Work and acceptance', headers: ['Stage', 'Owner', 'What passes'], rows: [
      ['Mobilise', 'Department sponsor and programme lead', 'Written scope, eligible introductions, funded staff cover and voluntary hotel signatures. Record introductions separately. Confirm review terms if commissioned.'],
      ['Baseline', 'Distribution lead and hotel finance', 'Record dates, room, terms, channels and source references. Match historical stays and list missing evidence.'],
      ['Repair', 'Hotel operational approver and vendor', 'Approve a versioned change and reversal plan. Repeat the original journey. Failed or rolled-back fixes stay open and lose claim eligibility.'],
      ['Monitor', 'Distribution lead and hotel finance', 'Reconcile completed stays, costs and relevant market changes weekly. Record scope, coverage, exclusions and approvals.'],
      ['Report', 'Programme lead and Department sponsor', 'Deliver a redacted evidence pack and programme summary. If commissioned, the independent reviewer reproduces eligible claims. Department records its decision and unresolved cases.'],
    ] },
    cards: [
      { title: 'Who enters the service', bullets: ['Hotels volunteer and sign their scope and permissions separately. Introductions alone create no service or billing obligation.', 'Eligibility and first-wave size: TBD — confirmed by the Department sponsor and InnMetric programme lead.'] },
      { title: 'When the next wave opens', bullets: ['Agree a usable-baseline threshold for each wave: TBD — confirmed by the measurement lead. Retest or roll back every change and confirm permissions, closeout capacity and specialist cover before opening the next wave.'] },
    ],
  },
  {
    id: 'timeline', label: 'Timeline', group: 'The programme', eyebrow: '03 / Schedule',
    title: "Service and evidence have separate dates.",
    summary: "Set each voluntary wave’s service, free-period, observation, record arrival and closeout dates before signature; open the next wave only after the baseline, retest, permissions and staffing gates pass.",
    table: { title: 'From signature to decision', headers: ['When', 'Work', 'Exit condition'], rows: [
      ['Before signature', 'Introductions, consent, capacity and protocol', 'Signed hotel scope and separate access permission. Confirm servicing dates, free-period anchor, evidence dates and costed cover.'],
      ['Baseline window', 'Audit and baseline', 'Prioritised findings; comparable periods and data gaps identified.'],
      ['Repair window', 'Approved repairs and retests', 'Change log, reversal instructions and pass or fail evidence.'],
      ['Observation window', 'Monitor outcomes', 'Comparable completed stays after the latest qualifying repair; finance reconciles as records arrive.'],
      ['Free-period close', 'No automatic conversion', 'No charges during the free period. A paid service starts only after the free period and a later written opt-in. Unfinished results remain interim.'],
      ['Records and review', 'Reconcile complete records, then review', 'Late records leave claims indicative. Set the record deadline by hotel invoice cycle and allow time for any independent review.'],
      ['Cohort closeout', 'Sponsor records the outcome', 'Expand, repeat a bounded check or stop. Record exceptions and owners.'],
    ] },
    note: 'Service, free period and evidence cut-offs are separate. Dates and minimum comparable window: TBD — confirmed by the programme and measurement leads. Late records do not extend service or trigger an invoice.',
  },
  {
    id: 'team', label: 'Responsibilities', group: 'The programme', eyebrow: 'People and decisions',
    title: 'Who approves the work and who carries it',
    summary: "The Department sponsor owns intake and closeout decisions; InnMetric owns delivery and escalation, the hotel owns permission and repairs, the vendor implements approved changes, hotel finance signs the worksheet and any independent reviewer owns its opinion; confirm deputies before mobilisation.",
    table: { title: 'Decision owners and exceptions', headers: ['Decision', 'Accountable party', 'Handoff or escalation'], rows: [
      ['Eligible scope and next intake', 'Department sponsor for authority, programme founder for capacity', 'Liaison arranges introductions. Both leads record readiness. Defer the wave if authority, cover or signed access is missing.'],
      ['Repair and rollback', 'Hotel operational approver', 'Distribution founder diagnoses and retests. Hotel or vendor applies the exact authorised change. A failed retest returns to the hotel owner.'],
      ['Access and reconciliation', 'Hotel data owner and hotel finance', 'Named technical support uses the signed field list. Finance signs the worksheet version and exceptions. Revocation stops collection.'],
      ['Independent opinion', 'Conflict-free external reviewer if commissioned', 'InnMetric assembles evidence; Department finance reviews exceptions. Reviewer reproduces claims independently. Agree appointment, remit, fee ceiling and a non-Department payer first.'],
      ['Expand, repeat or close', 'Department sponsor', 'Programme founder presents cohort results and capacity. Sponsor records the decision, exception owners and follow-up dates.'],
    ] },
    cards: [
      { title: 'Coverage and escalation', bullets: ['Record a deputy for each decision role, response times and the route to the programme lead and sponsor. Defer intake if critical cover or authority is missing.'] },
      { title: 'Department liaison time', bullets: ['Log kickoff, introductions, review, exceptions and actual hours. Staff estimate: TBD — confirmed by the Department sponsor.'] },
    ],
  },
  {
    id: 'commercial', label: 'Commercial Terms', group: 'Terms & evidence', eyebrow: '05 / Commercial terms',
    title: "Free pilot. Paid service only by written opt-in.",
    summary: `The voluntary pilot has no service or performance fee. ${paidService} ${paidServiceTerms}`,
    cards: [
      { label: 'Voluntary pilot', title: 'AED 0 in hotel fees', bullets: ['No service fee, performance fee, hotel levy or pool contribution. Hotels can leave in writing and separately revoke data access.', 'The proposal plans for two fee-free months; exact duration, start anchor and service dates: TBD — confirmed by the commercial lead.'] },
      { label: 'After the free period', title: 'Separately accepted package', bullets: ['The hotel receives a written scope, AED price, invoice start and cancellation terms. No automatic conversion or charge for past pilot activity.', 'Package unit and rates: TBD — confirmed by the commercial lead.'] },
      { label: 'Separate performance agreement', title: 'Two verified gain measures', bullets: ['Subject to agreed guardrails, the fee is the lesser of the agreed AED cap or the sum of the savings rate times positive independently verified savings and the revenue rate times positive independently verified attributable revenue gain. Count each AED once. No usable baseline, insufficient evidence, no independent reproduction or failed guardrail means no charge on that claim.', 'Rates, cap, eligibility, reconciliation and payment dates: TBD — confirmed by the commercial and measurement leads.'] },
      { label: 'Later phase only', title: 'Local supplier fund', bullets: [supplierFund, supplierFundTerms, 'Keep receipts and custody accounts separate, screen supplier eligibility and conflicts, authorise work, confirm delivery before settlement, reconcile and audit. Without approved custody, no transfer.'] },
    ],
    note: 'InnMetric funds its delivery and technical cover, subject to a costed plan. If a required resource is missing, defer the affected intake. If reviewer funding is missing, defer that review and hold affected claims as unverified.',
  },
  {
    id: 'data', label: 'Data & Security', group: 'Terms & evidence', eyebrow: '06 / Data & security',
    title: 'Hotel-approved access.\nNo guest identifiers.',
    summary: 'These are proposed live-pilot controls, not a claim that the demo is a production data platform. The demo uses synthetic data only.',
    cards: [
      { title: 'Access and consent', bullets: ['Obtain written hotel permission for a redacted summary export or a restricted read-only connection with a named account. No shared credentials or stored hotel website credentials.', 'No live access before signed field, access, UAE PDPL, hosting and transfer terms and a successful access-separation test.'] },
      { title: 'Minimum fields', bullets: ['Channel / agency, source market, booking and stay dates.', 'Room type, rate plan / promotion, nights, net room revenue and commission.', 'Every field needs a stated purpose in the data annex.', 'No guest names, contacts, IDs, payment data or free-text notes. Masked identifiers are not retrieved.'] },
      { title: 'Separation and security', bullets: ['Each hotel sees its own data. The Department receives aggregates; hotel-level disclosure requires separate hotel permission.', 'Give approved vendors and the reviewer only their specified access or redacted evidence. Use named accounts, least privilege, MFA, encryption in transit and at rest and access logs.', 'Hosting, transfer and incident contacts and notification timing: TBD — confirmed by the privacy lead and hotel data owner.'] },
      { title: 'Revocation and deletion', bullets: ['On revocation, disable credentials, stop collection and log completion. Revoke any downstream access.', 'Proposed working-extract deletion within 90 days of closeout, unless approved audit terms require longer; retention period and earlier exit schedule: TBD — confirmed by the privacy lead and hotel data owner. Confirm deletion in writing.'] },
    ],
  },
  {
    id: 'measurement', label: 'Measurement', group: 'Terms & evidence', eyebrow: '07 / Measurement',
    title: 'Savings are a calculation.\nNot a funding balance.',
    summary: "For comparable completed stays, InnMetric calculates savings at matched exposure and revenue gain against a market-adjusted counterfactual, reconciles evidence with hotel finance and records Department exceptions; commission external review if the Department requests it or if a performance claim is sought, and accept only independently reproduced results for performance fees.",
    cards: [
      { label: 'Separate measures · AED', title: 'Match each cost to the right exposure', bullets: ['Estimate expected selling costs using baseline rates at comparable post-repair exposure: percentage-based commission at comparable room revenue and fixed charges at their relevant eligible volumes. Deduct actual costs and incremental intervention costs. Lower rates or ADR alone are not proof of a distribution improvement.', 'Measure attributable revenue gain against comparable prior-year stays adjusted for market movement, inventory, ADR, promotions and other changes; use unchanged segments or staggered fixes where feasible. Exclude cancellations, unsupported attribution and financial effects already counted as savings.'] },
      { title: 'Comparable evidence', bullets: ['Match completed stays, terms, channels and date windows around the qualifying repair. Compare the same months in the prior year; use a short matched comparison as an early signal only.', 'No usable baseline: report retests and post-change results only.'] },
      { title: 'Sources and reporting', bullets: ['Use hotel finance, redacted OTA invoices and PMS or channel-manager aggregates.', 'Market source and access: TBD — confirmed by the measurement lead.', 'InnMetric tracks weekly and reports programme totals monthly. Hotel-level reporting needs written hotel agreement.'] },
      { title: 'Rules to agree before launch', bullets: ['Agree the share of eligible room revenue to reconcile with InnMetric’s technical lead and hotel finance.', 'Coverage, minimum stays, guardrails and matched windows: TBD — confirmed by the measurement lead. Use the Timeline for the hotel record deadline.'] },
    ],
    note: 'Agree the measurement protocol before launch. A short observation window is indicative only and cannot support a verified claim.',
  },
  {
    id: 'verification', label: 'Verification', group: 'Terms & evidence', eyebrow: '08 / Verification',
    title: 'Reconciliation first.\nIndependent review second.',
    summary: 'Internal sign-off is not independent verification. A commissioned external reviewer must reproduce any claim called independently verified from its source pack.',
    table: { title: 'Evidence ladder', headers: ['Label', 'Required evidence', 'Use'], rows: [
      ['Unavailable', 'No usable baseline, or data not shared.', 'Only retests and post-change observations; no savings claim.'],
      ['Indicative', 'Shorter than the agreed comparable window or below the agreed revenue reconciliation threshold.', 'Directional result, not a verified claim.'],
      ['Evidenced', 'Agreed comparable windows and reconciliation coverage met; hotel finance reconciles and Department reviews exceptions.', 'Reconciled claim under the agreed protocol.'],
      ['Independently verified', 'Evidenced + external reviewer reproduces and confirms the claim.', 'Only this result may be called independently verified.'],
    ] },
    cards: [
      { title: 'Review chain', bullets: ['InnMetric calculates and assembles the evidence.', 'Hotel finance reconciles to source records.', 'Department reviews exceptions; external reviewer checks the claim independently.'] },
      { title: 'Reviewer gate', bullets: ['Commission if the Department requests an independent opinion or the parties seek independent reproduction for a performance claim. Require a conflict-free reviewer and a defined remit and evidence access.', 'Reviewer fee and non-Department payer: TBD — confirmed by the programme lead and Department sponsor. Without this agreement do not commission paid review or call the result independently verified.'] },
    ],
  },
  {
    id: 'kpis', label: 'KPIs', group: 'Terms & evidence', eyebrow: '09 / Pilot measures',
    title: 'Eight measures.\nOne programme view.',
    summary: "InnMetric reports fault recurrence and repeat tests, direct share, costs, attributable gains, reconciliation coverage and voluntary continuation against approved baselines, coverage and pass levels, with missing and negative results visible before a decision to expand, repeat or stop.",
    table: { title: 'Pilot measures', headers: ['KPI', 'Formula', 'Source', 'Cadence / owner', 'Pass level and action'], rows: [
      ['Booking issues', 'Hotels with confirmed repeated fault ÷ eligible hotels tested', 'Dated audit', 'Weekly / Delivery lead', 'TBD — confirmed by the delivery lead; prioritise recurring faults.'],
      ['Fix rate', 'Passing retests ÷ approved findings', 'Change log and retest', 'Weekly / Delivery lead', 'TBD — confirmed by the delivery lead; reopen or roll back failures.'],
      ['Direct share', 'Direct completed nights ÷ all eligible completed nights', 'PMS and channel manager', 'Weekly / Distribution lead', 'TBD — confirmed by the measurement lead; investigate changes in mix.'],
      ['Selling-cost ratio', 'Eligible selling costs ÷ eligible net room revenue', 'OTA invoices and finance', 'Monthly / Hotel finance', 'TBD — confirmed by hotel finance; compare cost structure and investigate exceptions.'],
      ['Net cost savings · AED', 'Expected matched selling costs less actual and incremental costs', 'PMS, OTA invoices and finance', 'Closeout / Distribution lead; finance signs', 'TBD — confirmed by the measurement lead; do not claim unverified savings.'],
      ['Revenue and guardrails', 'Attributable net revenue gain separately from changes in nights, revenue and ADR', 'PMS and market statistics', 'Monthly / Measurement lead', 'TBD — confirmed by the measurement lead; withhold claims where guardrails fail.'],
      ['Reconciliation', 'Reconciled eligible revenue ÷ eligible revenue', 'Hotel finance', 'Closeout / Hotel finance', 'TBD — confirmed by hotel finance; downgrade unsupported claims.'],
      ['Continuation', 'Hotels opting in ÷ eligible hotels offered a separate plan', 'Signed acceptances', 'Closeout / Programme lead', 'TBD — confirmed by the programme lead; assess capacity and demand.'],
    ] },
    cards: [
      { title: 'Expand when the evidence supports it', bullets: ['See the Scenario Calculator for the proposed reconciliation threshold in the planning example only. Actual thresholds, guardrails and minimum stays: TBD — confirmed by the Department sponsor and measurement lead.', 'Show missing and negative evidence with positive results, together with delivery capacity and affordable cover.'] },
      { title: 'Repeat or stop', bullets: ['Repeat a bounded check if evidence is insufficient and a named owner can close the gap within the agreed window.', 'Stop or redesign if sufficient evidence misses thresholds, material harm persists or the gap cannot be recovered. Report unknown and negative results. The sponsor records reasons and next steps.'] },
    ],
  },
  {
    id: 'benefits', label: 'Fujairah Benefits', group: 'The decision', eyebrow: 'Fujairah’s tourism sector',
    title: 'Which problems recur, and who can act on them?',
    summary: "The pilot tests whether repeatable booking repairs support digital transformation, help hotels optimise room revenue and reduce avoidable selling costs; local supplier work belongs to a separately approved and funded phase.",
    table: { title: 'Benefit, evidence and Department decision', headers: ['Beneficiary', 'Measure and timing', 'Decision owner and action'], rows: [
      ['Digital transformation', 'Repeated booking faults and successful retests over eligible checks', 'Tourism operations prioritises issues and replicable fixes.'],
      ['Hotel revenue optimisation', 'Direct booking share and separately attributed room-revenue gain', 'Hotel finance reconciles results and the sponsor evaluates expansion.'],
      ['Economic sustainability', 'Eligible matched selling-cost savings, losses and repair costs', 'Sponsor weighs verified effects and staff capacity.'],
      ['Fujairah suppliers', 'Later phase only: AED paid to eligible suppliers and accepted jobs over jobs commissioned', 'Department finance checks custody, approved receipts, conflicts, delivery and audit.'],
    ] },
    cards: [
      { title: 'Later phases', bullets: [
        'Visitor feedback: use authorised sources to identify recurring issues and assign cases for follow-up.',
        'Department-branded tools: manage approved tourism services.',
        'Destination promotion: commission campaigns based on verified local strengths.',
        'Regional projects: consider separate tourism work with partners in other emirates or nearby markets.',
      ] },
    ],
    note: 'These services are outside the hotel pilot. Each needs separate approval, funding, staffing and permissions.',
  },
  {
    id: 'questions', label: 'Questions & Answers', group: 'The decision', eyebrow: '11 / Direct answers',
    title: 'The questions.\nThe short answers.',
    summary: 'Department commitments, delivery, commercial terms, evidence and safeguards in one place.',
  },
  {
    id: 'calculator', label: 'Scenario Calculator', group: 'The decision', eyebrow: '12 / Presentation tool',
    title: 'Change the assumptions.\nNot the agreed terms.',
    summary: "Fictional planning examples only. They do not set cohort, service, review or supplier fund commitments.",
  },
];

export const questions: { title: string; answer: string; target: SectionId }[] = [
  { title: 'What financial and operational commitments are expected from the Department?', answer: "The Department would provide AED 0 and, subject to written agreement, nominate a liaison and finance contact, introduce eligible volunteers and review a redacted closeout. The Department sponsor confirms liaison time and escalation cover before intake.", target: 'team' },
  { title: 'Can the pilot launch without a financial commitment from the Department?', answer: "The Department would pay AED 0 for the pilot; InnMetric would fund delivery and technical cover, and any requested independent review requires an agreed non-Department payer and capped fee or the affected review and claim must wait.", target: 'team' },
  { title: 'What is InnMetric’s revenue model and percentage of verified savings?', answer: "Hotels pay neither a service fee nor a performance fee during the free period; after separate written opt-in, the hotel pays the agreed AED package fee and, under separately signed terms, a capped share of independently verified cost savings and attributable revenue gain measured separately without double counting; pricing, start date, rates and AED cap: TBD — confirmed by the commercial lead.", target: 'commercial' },
  { title: 'How will financial savings be measured, monitored and independently verified?', answer: "For comparable completed stays, InnMetric calculates savings at matched exposure and revenue gain against a market-adjusted counterfactual, reconciles evidence with hotel finance and records Department exceptions; commission external review if the Department requests it or if a performance claim is sought, and accept only independently reproduced results for performance fees.", target: 'verification' },
  { title: 'What legal and financial framework would govern collected funds?', answer: "The hotel pays InnMetric only under its own accepted contract, and only in a separately approved phase may InnMetric transfer an agreed share of cleared service and performance receipts to an approved Department account or neutral custodian for eligible local suppliers; contribution basis, timing and thresholds: TBD — confirmed by Department finance and InnMetric finance.", target: 'commercial' },
  { title: 'Has this model succeeded in another tourism destination?', answer: "The combined model has not been implemented in any destination; Fujairah would be the first pilot if approved, and any component examples or team experience will be cited separately with checkable sources and limitations.", target: 'benefits' },
  { title: 'How will hotel and customer data be protected?', answer: "Before any live access, sign a data processing schedule for redacted exports or restricted read-only access, named accounts, least privilege, MFA, encryption, access logging, hosting and transfer, incident escalation, immediate revocation and documented deletion.", target: 'data' },
  { title: 'What outcomes and KPIs should the Department expect?', answer: "InnMetric reports fault recurrence and repeat tests, direct share, costs, attributable gains, reconciliation coverage and voluntary continuation against approved baselines, coverage and pass levels, with missing and negative results visible before a decision to expand, repeat or stop.", target: 'kpis' },
];

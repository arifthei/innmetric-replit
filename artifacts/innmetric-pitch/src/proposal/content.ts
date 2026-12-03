export type SectionId = 'roadmap' | 'implementation' | 'timeline' | 'team' | 'commercial' | 'data' | 'measurement' | 'verification' | 'kpis' | 'benefits' | 'questions' | 'calculator';
export interface Card { label?: string; title: string; bullets: string[] }
export interface ProposalTable { title: string; headers: string[]; rows: string[][] }
export interface Section {
  id: SectionId; label: string; group: string; eyebrow: string; title: string; summary: string;
  cards?: Card[]; table?: ProposalTable; note?: string;
}

export const sections: Section[] = [
  {
    id: 'roadmap', label: 'Roadmap', group: 'The programme', eyebrow: 'Decision requested',
    title: 'Which booking failures should Fujairah fix across hotels?',
    summary: 'InnMetric proposes a founder-led pilot with the Fujairah Tourism and Antiquities Department. Each hotel receives approved repairs and a finance worksheet. Management receives a cross-hotel view of recurring faults, reproducible fixes and any independently confirmed change in selling costs.',
    cards: [
      { title: 'Decision at this meeting', bullets: ['Nominate a liaison and convene tourism operations and finance. Confirm the eligible register, authority for free participation, staff time and the evidence management would accept.', 'Return the signed mobilisation sheet and specimen scorecard for a decision on the first five hotels.'] },
      { title: 'When management would decide', bullets: ['Allow one to two weeks for mobilisation. Four proposed waves start on programme Days 1, 29, 57 and 85. The last service ends on Day 129.', 'With a Day 20 repair and timely records, reserve a decision meeting around week 21 after first signature.'] },
      { title: 'Resources to confirm', bullets: ['Two founders would lead. Budget 50 founder-hours for five hotels with one repair each. Confirm specialist cover and a funded independent reviewer before the first signature.', 'Allow 12.5 Department liaison hours for scheduled meetings, plus introductions, exceptions and finance or legal review.'] },
      { title: 'What Fujairah could do next', bullets: ['Replicate proven booking fixes across eligible properties. Consider supplier work only after a separate funding decision and cleared receipts.', 'Commission visitor-feedback analysis to see what guests praise or struggle with across local tourism services and track the response.'] },
    ],
    note: 'The Department would decide on each intake and on any later service. Dates, capacity and thresholds below are planning assumptions for discussion.',
  },
  {
    id: 'implementation', label: 'Implementation Plan', group: 'The programme', eyebrow: 'Pilot delivery',
    title: 'From a broken booking link to a decision across hotels',
    summary: 'InnMetric records the original failure and tests the same journey after a hotel-approved repair. Each financial result follows its own evidence trail.',
    table: { title: 'Work and acceptance', headers: ['Stage', 'Owner', 'What passes'], rows: [
      ['Mobilise', 'Department sponsor and programme lead', 'Confirmed authority, eligible register, costed staff cover, independent reviewer and hotel signatures. Record meeting-only introductions separately.'],
      ['Baseline', 'Distribution lead and hotel finance', 'Record dates, room, terms, channels and source references. Match historical stays and list missing evidence.'],
      ['Repair', 'Hotel operational approver and vendor', 'Approve a versioned change and reversal plan. Repeat the original journey. Failed or rolled-back fixes stay open and lose claim eligibility.'],
      ['Monitor', 'Distribution lead and hotel finance', 'Reconcile completed stays, costs and relevant market changes weekly. Record scope, coverage, exclusions and approvals.'],
      ['Report', 'Programme lead and independent reviewer', 'Deliver a redacted hotel evidence pack and a summary across hotels. Reviewer reproduces eligible claims. Department records its decision and unresolved cases.'],
    ] },
    cards: [
      { title: 'Who enters the service', bullets: ['Seek written Department authority for required free participation within the agreed eligible cohort. Major international chains are exempt from required outreach. Each hotel signs its scope and controls data permission.', 'Aim for about 20 service hotels. Selected hotels may receive the AED 530 flat offer. Acceptance is explicit. Declining the price keeps the applicable free route available.'] },
      { title: 'When the next wave opens', bullets: ['Proposed gate for a five-hotel wave: four usable baselines, all changes retested or rolled back, and confirmed staff time for the next four weeks, including outstanding closeouts. See Responsibilities for proposed hours.', 'Release the next intake against that evidence. Defer starts if specialist capacity or permission is missing. Meeting-only introductions create no service or billing obligation.'] },
    ],
  },
  {
    id: 'timeline', label: 'Timeline', group: 'The programme', eyebrow: '03 / Schedule',
    title: '45 days of service.\nEvidence has its own cut-off.',
    summary: 'Each hotel’s clock starts at signature. Programme closeout follows the last hotel, not the first.',
    table: { title: 'From signature to decision', headers: ['When', 'Work', 'Exit condition'], rows: [
      ['Before Day 1', 'Introductions, consent, capacity and protocol', 'Signed scope and permissions; reviewer and funding agreed.'],
      ['Days 1–10', 'Audit and baseline', 'Prioritised findings; comparable periods and data gaps identified.'],
      ['Days 11–20', 'Approved repairs and retests', 'Change log, reversal instructions and pass / fail evidence.'],
      ['Days 21–45', 'Monitor outcomes', 'Completed-stay measures and finance reconciliation.'],
      ['By Day 30', 'Written ongoing-service quote', 'Hotel receives price and cancellation notice before any subscription.'],
      ['Day 45 / Day 46', 'Close service / subscription transition', 'Interim worksheet if observation is incomplete; subscription only under signed notice and cancellation terms.'],
      ['After the last hotel’s observation and source delivery', 'Consolidated reconciliation and review', 'Department chooses expand, repeat or stop. Set a separate deadline for receiving records.'],
    ] },
    note: 'A repair on Day 20 has 25 full post-fix days at service close. Day 45 is interim; Day 48 is the earliest four-week observation endpoint. Evidence still needs four comparable weeks before the fix. Record delivery is separate and does not extend the service period.',
  },
  {
    id: 'team', label: 'Responsibilities', group: 'The programme', eyebrow: 'People and decisions',
    title: 'Who approves the work and who carries it',
    summary: 'Two founders would own programme delivery and hotel distribution. The table assigns proposed decision rights. Technical specialists, deputies and the independent reviewer need confirmed availability before mobilisation.',
    table: { title: 'Decision owners and exceptions', headers: ['Decision', 'Accountable party', 'Handoff or escalation'], rows: [
      ['Eligible scope and next intake', 'Department sponsor for authority, programme founder for capacity', 'Liaison arranges introductions. Both leads record readiness. Defer the wave if authority, cover or signed access is missing.'],
      ['Repair and rollback', 'Hotel operational approver', 'Distribution founder diagnoses and retests. Hotel or vendor applies the exact authorised change. A failed retest returns to the hotel owner.'],
      ['Access and reconciliation', 'Hotel data owner and hotel finance', 'Named technical support uses the signed field list. Finance signs the worksheet version and exceptions. Revocation stops collection.'],
      ['Independent opinion', 'Department-approved external reviewer', 'InnMetric assembles evidence. Department finance reviews exceptions. Reviewer reproduces claims and records dissent. Agree selection, fee ceiling and a non-Department payer before launch.'],
      ['Expand, repeat or close', 'Department sponsor', 'Programme founder presents cohort results and capacity. Sponsor records the decision, exception owners and follow-up dates.'],
    ] },
    cards: [
      { label: 'Proposed by InnMetric, to confirm · Owner: InnMetric founder', title: 'Founder time', bullets: ['50 founder-hours per five-hotel wave. Per hotel: 3 hours for intake and baseline, 3 for one repair and retest, 2 for four weekly checks and 2 for closeout.', 'Two founders at 10 hours each per week for four weeks provide 80 hours. Reserve 12 hours for governance, leaving 68. A second repair at each hotel adds 15 hours. Arrange separate technical, vendor and independent review cover.'] },
      { label: 'Proposed by InnMetric, to confirm · Owner: the Department', title: 'Department liaison time', bullets: ['12.5 scheduled liaison hours: 1 hour for kickoff, 30 minutes weekly for 20 weeks and 90 minutes for closeout. Estimate introductions, escalations and legal or finance reviews separately.', 'Log actual hours and weekly peaks in wave one. Before the next intake, confirm cover for critical roles or defer that work. The reviewer remains independent.'] },
    ],
  },
  {
    id: 'commercial', label: 'Commercial Terms', group: 'Terms & evidence', eyebrow: '05 / Commercial terms',
    title: 'Clear pilot terms.\nNo invented price list.',
    summary: 'Department funding is AED 0. Hotel service contracts are separate from Department participation.',
    cards: [
      { label: 'Pilot · 45 days', title: 'AED 0 / optional AED 530', bullets: ['Required free participation is proposed within the scope confirmed by the Department. The free service costs AED 0 for all 45 days.', 'A selected subset may be offered AED 530 flat for all 45 days. Record the selection and written acceptance. The split is a planning choice.', 'No performance fee, hotel levy or pool contribution.', 'Hotels may exit in writing without a cancellation fee; paid-track refund terms: TBD.'] },
      { label: 'After the pilot', title: 'One package per hotel', bullets: ['S / M / L / XL package by hotel size and needs; room thresholds and monthly AED fees: TBD.', 'Revenue management add-on: AED TBD.', 'Provide the written quote by Day 30. Day 46 automatic start requires an accepted recurring price and terms, advance notice and the option to cancel by Day 45. A later or revised quote needs express acceptance before billing.', 'The hotel can cancel, or choose an agreed discounted or free first month if offered. Confirm ongoing cancellation and refund terms in writing.'] },
      { label: 'Optional · separate signature', title: 'Performance fee: TBD', bullets: ['Post-pilot only: TBD% of verified room-night selling-cost savings, capped at AED TBD per hotel / month.', 'The room-revenue comparison and observed revenue change are excluded from any fee.', 'No usable baseline or no positive savings: AED 0 performance fee.', 'Invoice only after reconciliation and sign-off; payment due days: TBD.'] },
      { label: 'Phase 2 · separate approval', title: 'Local supplier pool', bullets: ['InnMetric contributes from its own cleared service income. Hotels pay nothing extra.', 'Basis: subscription share, performance-income share, both or a fixed amount; TBD.', 'Rate, paying-client threshold, collection threshold and instalment schedule: TBD.', 'Department approves custody, allocations and supplier-only use before any transfer.'] },
    ],
    note: 'To be agreed before signature: capacity, package prices and room bands, add-on, performance rate / cap, payment days, cancellation / refund terms, incentives and pool economics. Calculator inputs are examples, not offers.',
  },
  {
    id: 'data', label: 'Data & Security', group: 'Terms & evidence', eyebrow: '06 / Data & security',
    title: 'Hotel-approved access.\nNo guest identifiers.',
    summary: 'These are proposed live-pilot controls, not a claim that the demo is a production data platform. The demo uses synthetic data only.',
    cards: [
      { title: 'Access and consent', bullets: ['Separate written hotel permission; revocable at any time.', 'Read-only channel-manager API limited to agreed fields, or a hotel-issued named tool account.', 'InnMetric does not store hotel website credentials.', 'No live feed before counsel approves storage and transfer under UAE PDPL.'] },
      { title: 'Minimum fields', bullets: ['Channel / agency, source market, booking and stay dates.', 'Room type, rate plan / promotion, nights, net room revenue and commission.', 'Every field needs a stated purpose in the data annex.', 'No guest names, contacts, IDs, payment data or free-text notes. Masked identifiers are not retrieved.'] },
      { title: 'Separation and security', bullets: ['Each hotel sees its own data; Department sees programme aggregates.', 'Hotel-level Department access requires that hotel’s written consent.', 'Reviewer receives redacted evidence; named accounts, MFA and least privilege.', 'Encryption in transit / at rest and access logs required; hosting and breach-notice timing: TBD.'] },
      { title: 'Go-live and deletion', bullets: ['Signed field / purpose / role / retention annex.', 'Identifier-free sample extract, access-separation test and security evidence.', 'Delete working extracts within 90 days of pilot closeout unless audit terms require longer.', 'Confirm deletion in writing; exit-specific deletion timing and nationality granularity: TBD.'] },
    ],
  },
  {
    id: 'measurement', label: 'Measurement', group: 'Terms & evidence', eyebrow: '07 / Measurement',
    title: 'Savings are a calculation.\nNot a funding balance.',
    summary: 'Use eligible completed room nights to measure savings. Show the room-revenue comparison and observed revenue change separately.',
    cards: [
      { label: 'Primary savings · AED', title: 'Selling costs per eligible room night', bullets: ['Divide baseline selling costs by eligible completed room nights, then multiply by eligible post-fix room nights.', 'Subtract actual selling costs and incremental intervention costs.', 'For comparison only, repeat the calculation using eligible room revenue instead of room nights. Do not use that figure for claims, verification or fees.', 'Exclude cancelled stays and unsupported attribution. Count each AED once, against one fix and one measure.'] },
      { title: 'Comparable evidence', bullets: ['At least four comparable weeks before and after the latest qualifying repair in the worksheet.', 'Match terms and channels; record rate, promotion and demand changes.', 'Cross-check prior-year months, net of Fujairah market movement.', 'No usable baseline: report retests and post-change results only.'] },
      { title: 'Sources and reporting', bullets: ['Hotel finance, redacted OTA invoices and PMS / channel-manager aggregates.', 'Department market statistics: access TBD.', 'InnMetric tracks weekly; Department receives monthly programme totals.', 'Hotel-level reporting requires written hotel agreement.'] },
      { title: 'Rules to agree before launch', bullets: ['Minimum completed stays per hotel: TBD.', 'Proposed reconciliation threshold: at least 90% of eligible room revenue.', 'Observation requires at least 28 days from the repair. The proposed source deadline is seven calendar days after both service and observation close, subject to hotel invoice cycles.', 'Track completed room nights, net revenue and ADR; guardrail tolerance: TBD.'] },
    ],
    note: 'The scorecard proposes 90% reconciliation. The final measurement protocol, sample size and guardrails must be agreed before launch; a short observation window remains Indicative.',
  },
  {
    id: 'verification', label: 'Verification', group: 'Terms & evidence', eyebrow: '08 / Verification',
    title: 'Reconciliation first.\nIndependent review second.',
    summary: 'Three party sign-off is not independent verification. The external reviewer must reproduce each claim from its source pack.',
    table: { title: 'Evidence ladder', headers: ['Label', 'Required evidence', 'Use'], rows: [
      ['Unavailable', 'No usable baseline, or data not shared.', 'Only retests and post-change observations; no savings claim.'],
      ['Indicative', 'Shorter than four comparable weeks or below the proposed 90% coverage.', 'Directional result, not a verified claim.'],
      ['Evidenced', 'Four comparable weeks before / after, ≥90% reconciled, hotel finance and Department reviewer sign-off.', 'Reconciled claim under the agreed protocol.'],
      ['Independently verified', 'Evidenced + external reviewer reproduces and confirms the claim.', 'Only this result may be called independently verified.'],
    ] },
    cards: [
      { title: 'Review chain', bullets: ['InnMetric calculates and assembles the evidence.', 'Hotel finance reconciles to source records.', 'Department reviews exceptions; external reviewer checks the claim independently.'] },
      { title: 'Reviewer gate', bullets: ['Department-approved; no stake in InnMetric or pilot hotels.', 'Remit, evidence access and funding agreed before launch.', 'Reviewer fee and payer: TBD. The Department does not fund it.'] },
    ],
  },
  {
    id: 'kpis', label: 'KPIs', group: 'Terms & evidence', eyebrow: '09 / Scorecard',
    title: 'Eight measures.\nOne programme view.',
    summary: 'Targets follow each hotel’s baseline in Days 1–10. Every result carries an evidence label; no pilot results are claimed here.',
    table: { title: 'Pilot scorecard', headers: ['KPI', 'Formula', 'Source', 'Cadence / owner', 'Target'], rows: [
      ['01 · Booking issues', 'Confirmed link, mobile, availability and parity failures', 'Audit', 'Days 1–10, then weekly / Delivery Lead', 'TBD'],
      ['02 · Fix rate', 'Passing retests ÷ hotel-approved findings', 'Change log + retest', 'Weekly / Delivery Lead', 'TBD'],
      ['03 · Direct share', 'Direct completed room nights ÷ all completed room nights', 'PMS / channel manager', 'Weekly / Distribution lead', 'TBD after baseline'],
      ['04 · Selling-cost ratio', '(Commissions + channel fees + discounts) ÷ eligible net room revenue', 'OTA invoices + finance', 'Monthly / Hotel finance', 'TBD after baseline'],
      ['05 · Net savings · AED', 'Baseline selling cost per eligible completed room night × eligible post-fix room nights − actual costs − incremental costs', 'PMS + OTA invoices + finance', 'Closeout / Distribution lead; finance signs', 'TBD'],
      ['06 · Revenue guardrail', 'Net room revenue, nights and ADR vs baseline, market-adjusted', 'PMS + market statistics', 'Monthly / Distribution lead', 'No decline beyond TBD%'],
      ['07 · Reconciliation', 'Reconciled eligible revenue ÷ eligible revenue', 'Hotel finance', 'Closeout / Hotel finance', '≥90% proposed for claims'],
      ['08 · Continuation', 'Continuing hotels ÷ pilot hotels; paid uptake ÷ hotels offered', 'Billing records', 'Closeout / Programme Lead', 'TBD'],
    ] },
    cards: [
      { title: 'Expand when the evidence supports it', bullets: ['Candidate thresholds for 20 hotels: at least 15 usable baselines and five distinct hotels with independently reproduced positive savings. Proposed reconciliation minimum per claim: 90% of eligible revenue.', 'Require a positive net across all comparable hotels including losses, agreed revenue guardrails and affordable delivery capacity. Hotel finance sets minimum stays and tolerance before repairs.'] },
      { title: 'Repeat or stop', bullets: ['Repeat a bounded check if evidence is insufficient and a named owner can close the gap within the agreed window.', 'Stop or redesign if sufficient evidence misses thresholds, material harm persists or the gap cannot be recovered. Report unknown and negative results. The sponsor records reasons and next steps.'] },
    ],
  },
  {
    id: 'benefits', label: 'Fujairah Benefits', group: 'The decision', eyebrow: 'Fujairah’s tourism sector',
    title: 'Which problems recur, and who can act on them?',
    summary: 'The hotel pilot gives the Department a list of recurring booking faults and the fixes worth repeating. A separately commissioned feedback service could surface experiences visitors describe publicly without filing a complaint, including experiences with excursions and other local suppliers.',
    table: { title: 'Benefit, evidence and Department decision', headers: ['Beneficiary', 'Measure and timing', 'Decision owner and action'], rows: [
      ['Visitors and hotels', 'Weekly: hotels with the same fault / hotels tested, passing retests / approved findings. Closeout: coverage and independently verified selling-cost changes.', 'Tourism operations prioritises the next cross-hotel check. Programme sponsor decides expansion against the KPI gates.'],
      ['Tourism operations and operators', 'Authorised sources: positive, mixed and adverse themes by language and supplier. Weekly time to triage, evidence-backed closures / actions due, and recurrence per 100 relevant observations.', 'Proposed triage trigger: three independent observations of the same issue in four weeks. Tourism operations checks context with the operator, assigns a due date and reviews recurrence four weeks later.'],
      ['Fujairah suppliers', 'Separately approved phase: AED actually paid to Fujairah suppliers, distinct local businesses paid and accepted jobs / commissioned jobs. Pilot pool stays AED 0.', 'Department finance reconciles cleared receipts and quarterly payments. Procurement checks eligibility and conflicts. Confirm delivery before payment and audit annually. InnMetric takes no supplier commission.'],
      ['Destination promotion', 'Baseline audience and referrals, qualified itinerary visits, event attendance, cost per qualified action and local production spend.', 'Promotion lead commissions media, social, YouTube, events or special operations through separate value-added service agreements. Release campaign claims against evidence and usage rights.'],
    ] },
    cards: [
      { title: 'Proposed visitor-intelligence development', bullets: ['Weeks 1–2 after funding: choose one supplier category, an Arabic/English taxonomy and an owner. Confirm rights source by source for collection, model use, retention and reporting. Use web scraping only where that method and use are authorised.', 'Weeks 3–6: build an authorised feed or permitted collector, deduplication and a bilingual review queue. Weeks 7–10: test classification on labelled examples in both languages, then trial human-approved routing, operator responses, reminders and closure tracking.'] },
      { title: 'Department products and regional work', bullets: ['Offer a managed internal workspace, external supplier access or a white-label turnkey product under an agreed scope. Test roles, correction workflow, training, data export, support and Department-run handover.', 'On-demand tourism projects with the Fujairah E-Government Department require a named sponsor, funding and technical acceptance. Additional emirate pilots and neighbouring-market B2B orders need a local delivery team and paying buyer. Track receipts, local payroll and paid Fujairah contracts separately.'] },
    ],
    note: 'Each future workstream starts after its own sponsor, budget, staffing and permissions are agreed. Public comments are a selected sample. Report coverage gaps and operator corrections with the findings.',
  },
  {
    id: 'questions', label: 'Questions & Answers', group: 'The decision', eyebrow: '11 / Direct answers',
    title: 'The questions.\nThe short answers.',
    summary: 'Department commitments, delivery, commercial terms, evidence and safeguards in one place.',
  },
  {
    id: 'calculator', label: 'Scenario Calculator', group: 'The decision', eyebrow: '12 / Presentation tool',
    title: 'Change the assumptions.\nNot the agreed terms.',
    summary: 'An illustrative monthly subscription-income scenario for phase 2. It is not a quote, forecast, approved ratio or funding commitment.',
  },
];

export const questions: { title: string; answer: string; target: SectionId }[] = [
  { title: 'What financial and operational commitments are expected from the Department?', answer: 'AED 0 in pilot funding. Seek written scope for eligible introductions and required free participation. Nominate a liaison and finance contact, review exceptions and decide at closeout. Allow 12.5 scheduled liaison hours plus introductions, legal and finance work. Hotel access requires separate permission.', target: 'team' },
  { title: 'What is InnMetric’s revenue model and percentage of verified savings?', answer: 'The pilot performance fee is 0%. Eligible free service is AED 0. Selected hotels may accept AED 530 flat. After the pilot, hotels may pay for a size- and needs-based subscription. An optional separately signed fee may apply only to independently verified room-night savings. Its percentage and cap are open for agreement. A room-revenue comparison earns no fee.', target: 'commercial' },
  { title: 'How will financial savings be measured, monitored and independently verified?', answer: 'Track weekly. Apply baseline selling cost per eligible completed room night to post-fix nights, then deduct actual selling and extra intervention costs. Hotel finance reconciles redacted source records. A conflict-free external reviewer reproduces eligible claims. A missing baseline supports a technical retest only.', target: 'verification' },
  { title: 'What legal and financial framework would govern collected funds?', answer: 'The pilot pool is AED 0. In a separately approved phase InnMetric could contribute from its own cleared receipts. Department legal and finance must approve custody, a contribution basis and thresholds, instalments, procurement and conflicts. Confirm supplier delivery before payment. Reconcile quarterly and audit annually.', target: 'commercial' },
  { title: 'Has this model succeeded in another tourism destination?', answer: 'InnMetric has no successful destination deployment of this combined model to cite. Fujairah would test it against local hotel records. The walkthrough and exhibits use synthetic examples.', target: 'benefits' },
  { title: 'Can the pilot launch without a financial commitment from the Department?', answer: 'Yes, under the proposed terms. The Department pays no pilot fee or subsidy and contributes nothing to a pool. Before signature, InnMetric must document how delivery and technical cover will be resourced and secure a non-Department payer and capped fee for the independent reviewer. If cover is missing, defer launch.', target: 'team' },
  { title: 'How will hotel and customer data be protected?', answer: 'Use approved fields, revocable read-only access and aggregate Department reporting. Exclude guest identifiers and payment data. Set hosting, transfer, retention, incident and deletion terms and test access separation before live access. Visitor-feedback collection requires separate source permissions.', target: 'data' },
  { title: 'What outcomes and KPIs should the Department expect?', answer: 'The Department receives recurring-fault counts, retest results, direct share, costs, net savings, revenue guardrails, reconciliation and continuation figures. The sponsor decides whether to expand, repeat or stop against thresholds agreed before repairs. Later supplier and visitor programmes have separate outcomes and funding.', target: 'kpis' },
];

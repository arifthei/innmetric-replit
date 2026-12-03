export type SectionId = 'roadmap' | 'implementation' | 'timeline' | 'team' | 'commercial' | 'data' | 'measurement' | 'verification' | 'kpis' | 'benefits' | 'questions' | 'calculator';
export interface Card { label?: string; title: string; bullets: string[] }
export interface ProposalTable { title: string; headers: string[]; rows: string[][] }
export interface Section {
  id: SectionId; label: string; group: string; eyebrow: string; title: string; summary: string;
  cards?: Card[]; table?: ProposalTable; note?: string;
}

export const sections: Section[] = [
  {
    id: 'roadmap', label: 'Roadmap', group: 'The programme', eyebrow: '01 / Direction',
    title: 'Fix booking paths.\nMeasure what changes.',
    summary: 'A 45-day hotel distribution pilot for the Fujairah Tourism and Antiquities Department.',
    cards: [
      { label: '01 · Agree', title: 'Set the boundaries', bullets: ['Department introduces eligible hotels and names a liaison.', 'Each hotel signs its own scope, permissions and terms.', 'Agree capacity, evidence rules and independent review before launch.'] },
      { label: '02 · Deliver', title: 'Run the pilot', bullets: ['Find booking failures and establish each hotel’s baseline.', 'Make hotel-approved, reversible fixes. Retest the same journey.', 'Track completed stays, selling costs and room revenue.'] },
      { label: '03 · Decide', title: 'Expand, repeat or stop', bullets: ['Reconcile source records and disclose evidence gaps.', 'Department decides using Fujairah’s own results.', 'No usable baseline means no savings claim.'] },
      { label: '04 · Separate approval', title: 'Consider local supplier funding', bullets: ['Phase 2 only; no pool accrual or transfers during the pilot.', 'Source: a share of InnMetric’s own collected income.', 'Department legal and finance approve custody and allocation rules.'] },
    ],
    note: 'Decision requested: name a Department liaison, agree eligible hotels and approve the pre-launch work. This proposal does not authorize hotel access or commit supplier funds.',
  },
  {
    id: 'implementation', label: 'Implementation Plan', group: 'The programme', eyebrow: '02 / Delivery',
    title: 'An owner and an output\nfor every step.',
    summary: 'InnMetric runs delivery. Hotels approve changes. The Department handles introductions, exceptions and the final decision.',
    table: { title: 'Delivery responsibilities', headers: ['Workstream', 'Owner', 'Output / acceptance'], rows: [
      ['Mobilisation', 'Programme Lead + Department liaison', 'Eligible cohort, introduction letters, signed terms and hotel contacts. Capacity cap: TBD.'],
      ['Baseline audit', 'Delivery Lead + Revenue Specialist', 'Booking links, mobile journey, availability and like-for-like prices; usable finance baseline.'],
      ['Repair sprint', 'Delivery Lead + hotel / vendor', 'Hotel-approved scope, rollback instructions, change log and matching retest evidence.'],
      ['Data access', '2 Backend Developers + hotel', 'Read-only integration or hotel-issued named account; signed field list and access-separation test.'],
      ['Monitoring', 'Revenue Specialist + hotel finance', 'Weekly tracking; reconciled completed-stay revenue and costs, with exceptions recorded.'],
      ['Closeout', 'Programme Lead + hotel finance + Department', 'Hotel worksheets and programme scorecard; external reviewer reproduces eligible claims.'],
    ] },
    cards: [
      { title: 'Before Day 1', bullets: ['Confirm cohort, delivery capacity and Department authority scope.', 'Sign hotel terms, data annex and measurement protocol.', 'Appoint and fund the independent reviewer; Department cost remains AED 0.'] },
      { title: 'At every repair', bullets: ['Hotel approves before any booking or rate change.', 'Log the original issue, change, retest and rollback route.', 'Failed retests remain open. A rollback removes the basis for that repair’s claim.'] },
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
    id: 'team', label: 'Team', group: 'The programme', eyebrow: '04 / Accountability',
    title: 'Five people.\nDefined responsibilities.',
    summary: 'Roles, not biographies. The Department, hotel contacts and independent reviewer sit outside the five-person InnMetric team.',
    table: { title: 'InnMetric delivery team', headers: ['Role', 'People', 'Accountability'], rows: [
      ['Programme Lead', '1', 'Department coordination, scope, scorecard sign-off and closeout readout.'],
      ['Distribution / Delivery Lead', '1', 'Hotel audits, repair approval, vendor coordination, retests and handover.'],
      ['Revenue Specialist', '1', 'Comparable baselines, cost / revenue measures and monitoring.'],
      ['Backend Developers', '2', 'Read-only data access, field controls, reporting and technical evidence.'],
    ] },
    cards: [
      { title: 'Department', bullets: ['One liaison for introductions and escalations.', 'Finance / review lead for reconciliation and closeout.', 'Hours per stage: TBD after the cohort is confirmed.'] },
      { title: 'Hotel and independent reviewer', bullets: ['Hotel operational approver signs changes and access.', 'Hotel finance reconciles source records.', 'External reviewer has no stake in InnMetric or the hotels; selection and funding: TBD.'] },
    ],
    note: 'Planning target: approximately 20 hotels. Final cohort and hotels per wave stay TBD until delivery capacity and Department scope are confirmed.',
  },
  {
    id: 'commercial', label: 'Commercial Terms', group: 'Terms & evidence', eyebrow: '05 / Commercial terms',
    title: 'Clear pilot terms.\nNo invented price list.',
    summary: 'Department funding is AED 0. Hotel service contracts are separate from Department participation.',
    cards: [
      { label: 'Pilot · 45 days', title: 'AED 0 / optional AED 530', bullets: ['Free cohort: AED 0 for the full service period.', 'Selected 8–10 hotels may be offered AED 530 flat for 45 days; written acceptance required.', 'No performance fee, hotel levy or pool contribution.', 'Hotels may exit in writing without a cancellation fee; paid-track refund terms: TBD.'] },
      { label: 'After the pilot', title: 'One package per hotel', bullets: ['S / M / L / XL package by hotel size and needs; room thresholds and monthly AED fees: TBD.', 'Revenue management add-on: AED TBD.', 'Written quote by Day 30; Day 46 subscription unless cancelled by Day 45 under signed terms.', 'No billing without advance notice. Monthly cancellation notice, annual terms and incentives: TBD.'] },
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
      { title: 'Comparable evidence', bullets: ['At least four comparable weeks before and after each fix.', 'Match terms and channels; record rate, promotion and demand changes.', 'Cross-check prior-year months, net of Fujairah market movement.', 'No usable baseline: report retests and post-change results only.'] },
      { title: 'Sources and reporting', bullets: ['Hotel finance, redacted OTA invoices and PMS / channel-manager aggregates.', 'Department market statistics: access TBD.', 'InnMetric tracks weekly; Department receives monthly programme totals.', 'Hotel-level reporting requires written hotel agreement.'] },
      { title: 'Rules to agree before launch', bullets: ['Minimum completed stays per hotel: TBD.', 'Proposed reconciliation threshold: at least 90% of eligible room revenue.', 'Observation requires at least 28 days from the repair. The source-record deadline is separate and remains TBD.', 'Track completed room nights, net revenue and ADR; guardrail tolerance: TBD.'] },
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
      ['03 · Direct share', 'Direct completed room nights ÷ all completed room nights', 'PMS / channel manager', 'Weekly / Revenue Specialist', 'TBD after baseline'],
      ['04 · Selling-cost ratio', '(Commissions + channel fees + discounts) ÷ eligible net room revenue', 'OTA invoices + finance', 'Monthly / Hotel finance', 'TBD after baseline'],
      ['05 · Net savings · AED', 'Baseline selling cost per eligible completed room night × eligible post-fix room nights − actual costs − incremental costs', 'PMS + OTA invoices + finance', 'Closeout / Revenue Specialist; finance signs', 'TBD'],
      ['06 · Revenue guardrail', 'Net room revenue, nights and ADR vs baseline, market-adjusted', 'PMS + market statistics', 'Monthly / Revenue Specialist', 'No decline beyond TBD%'],
      ['07 · Reconciliation', 'Reconciled eligible revenue ÷ eligible revenue', 'Hotel finance', 'Closeout / Hotel finance', '≥90% proposed for claims'],
      ['08 · Continuation', 'Continuing hotels ÷ pilot hotels; paid uptake ÷ hotels offered', 'Billing records', 'Closeout / Programme Lead', 'TBD'],
    ] },
    cards: [
      { title: 'Expand', bullets: ['Evidenced net savings and coverage in at least TBD hotels.', 'No unresolved guardrail breach.', 'Supplier programme still needs separate approval.'] },
      { title: 'Repeat or stop', bullets: ['Repeat when results are only Indicative; observe longer or widen agreed access.', 'Stop if no Evidenced saving or an unresolved guardrail breach.', 'Department records the closeout decision and exceptions.'] },
    ],
  },
  {
    id: 'benefits', label: 'Fujairah Benefits', group: 'The decision', eyebrow: '10 / Fujairah’s tourism sector',
    title: 'Keep the value local.\nProve the benefit first.',
    summary: 'The combined model has not run in another destination. Fujairah’s decision rests on its own pilot, not borrowed success claims.',
    cards: [
      { label: 'During the pilot', title: 'A usable distribution baseline', bullets: ['A hotel-by-hotel view of booking failures and selling costs.', 'Retested fixes that other Fujairah hotels can repeat.', 'One reporting protocol, with evidence gaps visible.'] },
      { label: 'Measured, not promised', title: 'Lower selling costs', bullets: ['Test whether more completed direct bookings reduce commissions paid outside the emirate.', 'Separate savings from room-revenue gains.', 'Targets stay TBD until baseline; no guaranteed uplift.'] },
      { label: 'Phase 2 only', title: 'Work for local suppliers', bullets: ['Department-directed funding for hotel improvements by Fujairah-based suppliers.', 'Source: InnMetric’s collected income; no public-budget contribution.', 'Hotel eligibility does not depend on buying InnMetric services.'] },
      { label: 'Department control', title: 'An informed next step', bullets: ['AED 0 Department pilot funding.', 'Continue, adjust or stop at closeout.', 'No commercial endorsement or operational mandate is implied.'] },
    ],
    note: 'Evidence boundary: third-party benchmark references still need source links, geography and period. They are not used here as proof or as forecast inputs. Delivery can start without the AI tools under development.',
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
  { title: 'What does the Department commit?', answer: 'AED 0. Name a liaison, confirm scope, introduce eligible hotels and review results. Staff hours are TBD. There is no endorsement, data-access authority or hotel-operations mandate. Service is voluntary unless legal authority for required free participation is confirmed in writing; hotels may decline data sharing without penalty.', target: 'implementation' },
  { title: 'What do hotels receive, and can they decline?', answer: '45 days of audit, approved repairs, monitoring and closeout. Free cohort: AED 0. A selected 8–10 hotels may accept an AED 530 flat paid offer. Each signs separately; a meeting creates no service obligation. Hotels can decline, revoke access or exit under signed terms. Major international chains are exempt from required outreach.', target: 'commercial' },
  { title: 'How does InnMetric earn revenue?', answer: 'After Day 45, hotel subscriptions by size and need; prices TBD. An optional, separately signed performance fee may apply only to verified room-night savings after the pilot; rate and cap TBD. No performance fee during the pilot. Written notice and a quote precede any Day 46 subscription.', target: 'commercial' },
  { title: 'How will savings be measured and verified?', answer: 'Apply baseline selling cost per eligible completed room night to eligible post-fix room nights, then subtract actual and incremental costs. The room-revenue method is for comparison only. No usable baseline means no savings claim. Only an external reviewer’s confirmation supports “independently verified.”', target: 'verification' },
  { title: 'Who controls the supplier fund?', answer: 'There is no pilot fund accrual or transfer. Phase 2 needs separate approval. The Department chooses a controlled account or neutral custodian and sets supplier-only allocation rules. InnMetric does not hold, allocate or receive pool funds. Contributions come only from its cleared income; rate, basis and thresholds TBD.', target: 'commercial' },
  { title: 'How are suppliers selected and paid?', answer: 'Department procurement and conflict-of-interest rules apply. Eligible work is hotel improvements by Fujairah-based suppliers. InnMetric receives no supplier commission. Hotel and Department confirm delivery before payment. Keep receipts, scope, delivery and payment records; reconcile quarterly and audit annually. Co-payments: TBD.', target: 'benefits' },
  { title: 'Has this been done elsewhere, and why Fujairah?', answer: 'Not as a combined model. The pilot tests booking-path fixes, evidenced gains and the case for later local-supplier funding. Its value is a Fujairah baseline, repeatable fixes and a Department-controlled decision. Third-party benchmarks are not evidence of pilot results.', target: 'benefits' },
  { title: 'How is hotel and guest data protected?', answer: 'Hotel-approved, read-only access; no guest identifiers or payment data. Hotels see their own records; the Department sees aggregates unless the hotel agrees otherwise. Hosting, transfer, breach notice and security evidence must be settled before a live feed. Working extracts are deleted within 90 days of closeout unless audit terms require longer.', target: 'data' },
];

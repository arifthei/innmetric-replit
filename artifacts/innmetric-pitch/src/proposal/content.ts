export type SectionId = 'roadmap' | 'implementation' | 'timeline' | 'team' | 'commercial' | 'data' | 'measurement' | 'verification' | 'kpis' | 'benefits' | 'questions' | 'calculator';
export interface Card { label?: string; title: string; bullets: string[] }
export interface ProposalTable { title: string; headers: string[]; rows: string[][] }
export interface Section {
  id: SectionId; label: string; group: string; eyebrow: string; title: string; summary: string;
  cards?: Card[]; table?: ProposalTable; note?: string;
}

export const freeDays = 45;
export const monthlyFees = [
  { band: '1 to 49 rooms', usd: 549, aed: 2016 },
  { band: '50 to 149 rooms', usd: 829, aed: 3045 },
  { band: '150 to 300 rooms', usd: 1249, aed: 4587 },
  { band: 'More than 300 rooms', usd: 1749, aed: 6423 },
];
export const paidService = "After the free 45 days a hotel pays only if it signs a separate acceptance: a monthly fee by hotel size plus 10% of verified attributable revenue gain. There is no cap on the percentage; it moves only with verified gain.";
export const paidServiceTerms = "Monthly fees excluding VAT, converted from USD at 3.6725: AED 2,016 for 1 to 49 rooms; AED 3,045 for 50 to 149 rooms; AED 4,587 for 150 to 300 rooms; AED 6,423 for more than 300 rooms.";
export const supplierFund = "The fund comes from InnMetric's own income: 10% of every fee InnMetric receives from a participating hotel, monthly fees and performance fees alike, measured before VAT. Hotels pay nothing extra and the Department contributes AED 0.";
export const supplierFundTerms = "Holder: the Department, in a separate account. A neutral custodian is a fallback only if the Department cannot hold the account.";
const proposedFundAccrual = "Nothing accrues during the free 45 days. From each hotel's first paid month InnMetric records 10% of the fees actually received in a separate ledger. A refunded or credited fee reduces the accrual by the same 10%. Hotels pay nothing extra and the Department contributes AED 0.";
const pendingFundCustody = "Until the Department's fund account opens, accrued sums stay in InnMetric's separate ledger. They are not spent or counted as fund cash and are released only on the Department's written instruction.";
const fundDecisionOwner = "Once the account is open InnMetric transfers the balance, then pays each quarter within 30 days of the quarter's end with a fund statement by hotel size band.";
const reviewerPolicy = "InnMetric asks the Department to carry out the independent review through its own team or a government body it names. If the Department prefers an external reviewer, InnMetric pays the fee and the scope is agreed in writing first.";
const revenueFormula = "Revenue gain = net room revenue for the month less the baseline × (1 + Fujairah market change). The baseline is the same month of the prior year; the previous month is used only if the hotel has no prior-year record and both months fall in the same season (October to April or May to September). Net room revenue excludes VAT and the taxes and fees the hotel collects on behalf of government.";

export const sections: Section[] = [
  {
    id: 'roadmap', label: 'Roadmap', group: 'The programme', eyebrow: 'Preliminary proposal',
    title: 'Which booking failures should Fujairah fix across hotels?',
    summary: "InnMetric proposes a voluntary programme with four to five Fujairah hotels. Each hotel starts with a 45-day pilot, free of charge, covering the diagnosis and the repairs. Hotels that continue move to a paid service measured monthly for six months; the programme runs nine to ten months to the Department's closeout decision. The Department pays AED 0 and is asked for a liaison, a finance contact and introductions to willing hotels. This is a preliminary proposal for discussion; nothing in it is signed or binding.",
    cards: [
      { title: 'What we ask of the Department', bullets: ['Name a liaison and a finance contact. Agree who may introduce volunteer hotels.', 'Share monthly hotel occupancy and revenue statistics for Fujairah, if collected, as the market series.', 'Carry out the independent review through its own team or a government body it names.', 'Hold the local supplier fund in a separate Department account. Advise InnMetric on registering its contracting entity and licence in Fujairah.'] },
      { title: 'When management would decide', bullets: ['At the midpoint review after the third measurement month of the last hotel. At closeout, four weeks after the last hotel finishes.'] },
      { title: 'Time asked of the Department', bullets: ['About 30 hours across the pilot for the liaison and finance contact, mostly in the first month, at the midpoint and at closeout. The independent review adds time that depends on its agreed scope.'] },
      { title: 'What Fujairah could do next', bullets: ['Repeat proven booking fixes across eligible hotels. Fund approved local supplier work from the Department-held fund once it has cleared receipts.'] },
    ],
    note: 'The Department decides whether to open each wave. Each hotel chooses whether to join and whether to buy the paid service after its free 45 days.',
  },
  {
    id: 'implementation', label: 'Implementation Plan', group: 'The programme', eyebrow: 'Pilot delivery',
    title: 'From a broken booking link to a decision across hotels',
    summary: "Five stages: mobilise, baseline, approved repairs, six months of measurement per hotel and closeout. Failed or rolled-back changes stay open and earn no claim.",
    table: { title: 'Stages and gates', headers: ['Stage', 'Duration and owner', 'Gate to the next stage'], rows: [
      ['1. Mobilise', '4 weeks; Department liaison and InnMetric', 'Measurement protocol and KPI definitions approved; each hotel signs its scope and a separate data-access permission.'],
      ['2. Baseline and diagnosis', 'About 2 weeks per hotel; InnMetric with hotel finance', 'The hotel signs its baseline. The Department receives a measured Fujairah baseline report.'],
      ['3. Approved repairs', '2 to 4 weeks per hotel; hotel approver and vendor', 'Retest passed or change rolled back. Stages 2 and 3 fall inside the free 45 days.'],
      ['4. Measurement', '6 months per hotel; InnMetric, signed by hotel finance', 'Monthly sign-off by hotel finance; midpoint decision by the Department. Continues only for hotels that accept the paid service.'],
      ['5. Closeout', '4 weeks after the last hotel finishes; Department', 'Final report and evidence pack; the Department decides to continue, adjust or stop.'],
    ] },
    cards: [
      { title: 'Who can join', bullets: ['A licensed hotel or hotel apartment in Fujairah of any size that sells online through at least one OTA, can share its own finance records and joins voluntarily.', 'The first wave takes four to five volunteers from different size bands where possible.'] },
      { title: 'When another wave opens', bullets: ['At the midpoint review the Department may open a further wave of up to five hotels. It opens only if three-quarters of the current wave have a usable baseline and a passed retest, InnMetric confirms capacity in writing and the Department agrees.'] },
      { title: 'Evidence annex', bullets: ['The combined programme has not been implemented in any destination. Fujairah would be the first.', 'The detailed proposal lists checked sources with labels and limits: Expedia Group and Censuswide, HotelRunner, D-EDGE, HOTREC, Fáilte Ireland, Cornell, Fort Worth, the Dubai Tourism Dirham and IPMVP.', 'Team experience is personal observation and is not evidence of results for Fujairah. The fictional worksheet below is not proof of prior results.'] },
    ],
  },
  {
    id: 'timeline', label: 'Timeline', group: 'The programme', eyebrow: '03 / Schedule',
    title: "Free 45 days. Then six months of measurement.",
    summary: "The programme runs nine to ten months from the Department's written approval to its closeout decision. Each hotel's pilot is its first 45 days. Hotels start at different dates within these windows.",
    table: { title: 'From signature to decision', headers: ['When', 'Work', 'Exit condition'], rows: [
      ['Weeks 1 to 4', 'Mobilise', 'Protocol approved; signed scope and access permission for each hotel.'],
      ['Days 1 to 45 per hotel', 'Baseline, diagnosis and approved repairs, free of charge', 'Retest passed or change rolled back. No charge for this period.'],
      ['Day 46', 'Paid service starts only on separate written acceptance', 'No automatic conversion. A hotel that declines leaves with its baseline and retest results.'],
      ['6 months per hotel', 'Monthly measurement and reports', 'Hotel finance signs each month; a revenue-gain claim needs at least three complete post-repair months.'],
      ['After the third month of the last hotel', 'Midpoint review', 'The Department decides on a further wave.'],
      ['4 weeks after the last hotel', 'Closeout', 'The Department decides to continue, adjust or stop.'],
    ] },
    note: 'Durations are planning estimates and exclude the Department’s internal approval time. Late records leave claims Indicative and do not extend the free period.',
  },
  {
    id: 'team', label: 'Responsibilities', group: 'The programme', eyebrow: 'People and decisions',
    title: 'Who approves the work and who carries it',
    summary: "The Department introduces hotels, runs the independent review and holds the fund. Each hotel approves every repair and its finance team signs each reconciliation. InnMetric delivers the work with its own team and funds its own delivery cost.",
    table: { title: 'Decision owners', headers: ['Party', 'Responsibilities', 'Time expected (estimate)'], rows: [
      ['The Department', 'Names a liaison and a finance contact. Introduces volunteer hotels. Approves the measurement protocol. Reviews monthly programme reports. Decides at the midpoint and at closeout. Carries out or appoints the independent review. Holds the fund account.', 'About 30 hours across the pilot plus the agreed review scope'],
      ['Participating hotels', 'Sign their own scope and a separate data-access permission. Share booking, rate and cost records. Approve each repair and its rollback plan. Have hotel finance sign each monthly reconciliation. Decide separately whether to buy the paid service.', 'About 25 hours per hotel across the pilot'],
      ['InnMetric', 'Delivers with its own team from day one; the AI tool in development is not needed. Builds each baseline, diagnoses and repairs with hotel approval, measures revenue gain and sends monthly reports. Sets aside 10% of its fees for the fund.', 'About 22 working days per hotel'],
    ] },
    cards: [
      { title: 'Contacts', bullets: ['Tunahan Aras, Co-founder and Hotel Distribution Lead: tunahan@innmetric.com.', 'Mert Çarıkçı, Co-founder and Product Operations Lead, based in Dubai: mert@innmetric.com.'] },
      { title: 'Cover', bullets: ['Each party names a deputy and its response times at kickoff. A wave pauses if a liaison or an approver is unavailable and no deputy can act.'] },
    ],
  },
  {
    id: 'commercial', label: 'Commercial Terms', group: 'Terms & evidence', eyebrow: '05 / Commercial terms',
    title: "45 days free. Paid service only by written acceptance.",
    summary: `The Department pays AED 0. Each hotel's first 45 days carry no service fee, no percentage and no fund contribution. ${paidService}`,
    cards: [
      { label: 'Days 1 to 45', title: 'AED 0 for every hotel', bullets: ['No service fee, percentage or fund contribution. The period is planned to cover the diagnosis and the repairs.', 'A hotel can leave in writing and revoke data access at any time.'] },
      { label: 'From day 46', title: 'Monthly fee by hotel size', bullets: [paidServiceTerms, 'Covers the audit, repairs, monitoring, the monthly report and a scan for sales outside the hotel’s control. Invoiced at the start of each month.'] },
      { label: 'Performance percentage', title: '10% of verified revenue gain', bullets: [revenueFormula, 'No cap. Gains during the free 45 days carry no percentage. No usable baseline or a failed guardrail means no percentage on that claim. Invoiced every three months on the cumulative total after the reports are approved; overbilling is credited against the next invoice.'] },
      { label: 'Local supplier fund', title: '10% of InnMetric’s fees', bullets: [supplierFund, proposedFundAccrual, pendingFundCustody, fundDecisionOwner] },
      { label: 'Custody and contracting', title: 'Department account', bullets: [supplierFundTerms, 'Before the first transfer, eligibility rules, conflict checks, approval and delivery records, settlement and audit rights are agreed. InnMetric does not choose suppliers or make supplier payments.', 'InnMetric’s contracting entity and licence in Fujairah are being set up with the Department’s guidance and are named before any hotel agreement.'] },
    ],
    note: 'Worked example (illustration, not a forecast): net room revenue AED 900,000 against AED 850,000 in the same month last year with the market up 2% gives a baseline of AED 867,000 and a gain of AED 33,000. The performance fee is AED 3,300; with the AED 3,045 monthly fee InnMetric receives AED 6,345 and the fund share is AED 634.50.',
  },
  {
    id: 'data', label: 'Data & Security', group: 'Terms & evidence', eyebrow: '06 / Data & security',
    title: 'Hotel-approved access.\nNo guest identifiers.',
    summary: 'No live access until the data schedule is signed with each hotel. Hotel data stays in the UAE. The demo uses synthetic data only.',
    table: { title: 'Data annex · approved inputs and purpose', headers: ['Field group', 'Purpose'], rows: [
      ['Channel or agency and source market', 'Compare channel mix and identify changes in outside-control sales.'],
      ['Booking and stay dates, room type and rate plan or promotion', 'Align comparable completed stays and document timing, inventory or offer changes.'],
      ['Completed nights, net room revenue and selling costs', 'Reconcile to finance and calculate the revenue measures.'],
      ['Guest identifiers, payment details and free text', 'Not collected or accessed.'],
    ] },
    cards: [
      { title: 'Access and consent', bullets: ['Written hotel permission for a redacted summary export or a restricted read-only connection with a named account. No shared credentials or stored hotel website credentials.', 'A successful access-separation test before any live access.'] },
      { title: 'Separation and security', bullets: ['Each hotel sees its own data. The Department receives aggregates; hotel-level data needs that hotel’s written agreement.', 'Named accounts, least privilege, MFA, encryption in transit and at rest and access logs.'] },
      { title: 'Hosting and incident response', bullets: ['Source records stay with each hotel. Programme data InnMetric does not need to keep is held by the Department on its own infrastructure or in a UAE cloud region it chooses. Any processor InnMetric uses is listed in the signed data schedule.', 'InnMetric restricts access at once and notifies the hotel’s authorised contact within 24 hours of confirming a breach, informing the Department if programme data is affected.'] },
      { title: 'Revocation and deletion', bullets: ['On revocation InnMetric disables credentials, stops collection and deletes working extracts within 30 days, confirming in writing.', 'Working extracts are deleted within 90 days of closeout. The redacted evidence pack and signed worksheets are kept for 24 months for audit. UAE Federal Decree-Law No. 45 of 2021 applies.'] },
    ],
  },
  {
    id: 'measurement', label: 'Measurement', group: 'Terms & evidence', eyebrow: '07 / Measurement',
    title: 'Only revenue gain is billed.\nSeasons are never mixed.',
    summary: 'Each hotel is measured against its own records. The percentage applies only to attributable revenue gain; selling costs are reported but carry no fee.',
    cards: [
      { label: 'Formula · AED', title: 'Market-adjusted, same season', bullets: [revenueFormula, 'A May result is never compared with April. Without a same-season baseline the claim is Indicative and not billed. A negative result is reported and earns no fee.'] },
      { title: 'Guardrails and windows', bullets: ['A claim stands only if completed room nights and net room revenue after selling costs did not fall against the market-adjusted baseline.', 'A revenue-gain claim needs at least three complete post-repair months, each matched to its baseline month.'] },
      { title: 'Market source', bullets: ['The Department’s monthly occupancy and revenue statistics, which InnMetric asks for. Otherwise the Fujairah Statistics Centre’s published figures. Without a usable market series, claims stay Indicative and are not billed.', 'The season split follows published travel guidance until the Department’s statistics allow a split based on Fujairah’s own data.'] },
      { title: 'Reconciliation', bullets: ['A claim is Evidenced only if at least 95% of the hotel’s eligible net room revenue in the period reconciles to its finance records.', 'Each hotel receives its own comparison every month; the Department receives programme totals.'] },
    ],
    note: 'The measurement protocol is approved by the Department in the mobilise stage, before any hotel starts.',
  },
  {
    id: 'verification', label: 'Verification', group: 'Terms & evidence', eyebrow: '08 / Verification',
    title: 'Reconciliation first.\nDepartment review second.',
    summary: 'Hotel finance reconciles every claim. The Department or a government body it names reviews the results independently before any amount moves to the fund.',
    table: { title: 'Evidence ladder', headers: ['Label', 'Required evidence', 'Use'], rows: [
      ['Unavailable', 'No usable baseline or no data shared.', 'Retests and post-change observations only; no revenue-gain claim.'],
      ['Indicative', 'Window shorter than agreed, no same-season baseline or reconciliation below 95%.', 'Directional result; not billed.'],
      ['Evidenced', 'Agreed windows and reconciliation met; hotel finance has reconciled; the Department has reviewed exceptions.', 'The basis for the performance percentage.'],
      ['Independently verified', 'Evidenced and reproduced by the Department’s reviewer from the redacted source pack.', 'The only result called independently verified.'],
    ] },
    cards: [
      { title: 'Review chain', bullets: ['InnMetric calculates and assembles the evidence.', 'Hotel finance reconciles to source records.', 'The Department’s reviewer reproduces the claim from the redacted records.'] },
      { title: 'Reviewer', bullets: [reviewerPolicy, 'A claim the reviewer cannot reproduce is withdrawn from billing, credited back to the hotel if already billed and left out of the fund calculation.'] },
    ],
  },
  {
    id: 'kpis', label: 'KPIs', group: 'Terms & evidence', eyebrow: '09 / Pilot measures',
    title: 'Nine pilot measures.\nEach with a target.',
    summary: 'Targets are proposed pilot targets, not promised results. The Department can adjust them at baseline sign-off. Missing and negative results are reported with the positive ones.',
    table: { title: 'Pilot measures', headers: ['KPI', 'Formula', 'Source', 'Cadence / owner', 'Pilot target'], rows: [
      ['Booking issues', 'Hotels with confirmed repeated fault ÷ eligible hotels tested', 'Dated audit', 'Weekly / InnMetric', 'Every hotel audited within 14 days of signing; each confirmed fault enters the repair queue.'],
      ['Fix rate', 'Passing retests ÷ approved findings', 'Change log and retest', 'Weekly / InnMetric', 'At least 80% pass within the free 45 days; failures are reopened or rolled back.'],
      ['Direct share', 'Direct completed nights ÷ all eligible completed nights', 'PMS and channel manager', 'Weekly / InnMetric', 'Up at least 2 percentage points on the same-season baseline by measurement month 6 in at least half of the hotels.'],
      ['Outside-control sales share', 'Eligible net room revenue from channels where the hotel does not control the point of sale ÷ all eligible net room revenue', 'PMS, channel manager and hotel finance', 'Monthly / InnMetric', 'Lower than baseline by measurement month 6 in at least half of the hotels where it was found.'],
      ['Recovered bookings', 'Distinct eligible completed bookings with documented recovery after a confirmed fault, excluding cancellations and duplicates', 'Redacted booking records and retest log', 'Monthly / InnMetric', 'At least one documented recovery in each hotel with a confirmed fault; reported in number and AED.'],
      ['Selling-cost ratio', 'Eligible selling costs ÷ eligible net room revenue', 'OTA invoices and finance', 'Monthly / Hotel finance', 'No rise against the same months of the prior year in at least three of four hotels.'],
      ['Revenue and guardrails', 'Attributable net revenue gain, shown apart from changes in nights, revenue and ADR', 'PMS and market statistics', 'Monthly / InnMetric', 'No billed claim with a failed guardrail; a positive attributable gain in at least half of the hotels by measurement month 6.'],
      ['Reconciliation', 'Reconciled eligible revenue ÷ eligible revenue', 'Hotel finance', 'Monthly / Hotel finance', 'At least 95% in every billed month; below that the claim is Indicative.'],
      ['Continuation', 'Hotels accepting the paid service ÷ eligible hotels offered it', 'Signed acceptances', 'Closeout / InnMetric', 'At least half of the hotels offered the paid service accept it.'],
    ] },
    cards: [
      { title: 'Fund measures · once the account is open', bullets: ['AED transferred to the fund: cleared transfers to the Department account in the period, excluding accruals and unpaid amounts.', 'AED paid to eligible local suppliers: settled payments backed by approved invoices and accepted delivery. The Department reconciles these monthly to the fund ledger and bank records. No fund target applies during the pilot.'] },
      { title: 'Expand', bullets: ['Expand when claims are Evidenced and meet the pilot targets, InnMetric has confirmed capacity and the fund account is open.'] },
      { title: 'Repeat or stop', bullets: ['Repeat a bounded check if evidence is insufficient and a named owner can close the gap within the agreed window.', 'Stop when sufficient evidence misses the targets or material harm persists. The Department records its reasons and next steps.'] },
    ],
  },
  {
    id: 'benefits', label: 'Fujairah Benefits', group: 'The decision', eyebrow: 'Fujairah’s tourism sector',
    title: 'Which recurring problems can Fujairah address?',
    summary: "The pilot tests whether repeatable booking repairs support digital transformation, help hotels grow room revenue and fund local supplier work from InnMetric’s own income.",
    table: { title: 'Benefit, evidence and Department decision', headers: ['Beneficiary', 'What we report', 'How the Department can use it'], rows: [
      ['Digital transformation', 'Booking and rate faults found, fixed and retested; a measured Fujairah baseline of booking and commission costs', 'Prioritise recurring faults and the fixes that can be repeated across hotels.'],
      ['Hotel revenue optimisation', 'Direct booking share and market-adjusted room-revenue gain', 'Judge whether to expand to more hotels.'],
      ['Economic sustainability', 'Verified revenue gain, selling costs, repair costs and what each hotel keeps after InnMetric’s fees', 'Weigh verified effects against staff time; no call on the Department’s budget.'],
      ['Fujairah suppliers', 'AED paid to eligible suppliers from the Department-held fund and accepted jobs', 'The Department checks receipts, conflicts and delivery before each payment.'],
    ] },
    note: 'Fujairah had 34 hotels and more than 5,000 rooms in 2025 (Fujairah Statistics Centre). Each 1% of extra room revenue across those rooms is worth about AED 4.7 to 5.9 million a year. This is arithmetic, not a forecast.',
  },
  {
    id: 'questions', label: 'Questions & Answers', group: 'The decision', eyebrow: '11 / Direct answers',
    title: 'The questions.\nThe short answers.',
    summary: 'Department commitments, delivery, commercial terms, evidence and safeguards in one place.',
  },
  {
    id: 'calculator', label: 'Scenario Calculator', group: 'The decision', eyebrow: '12 / Presentation tool',
    title: 'Change the assumptions.\nNot the proposed terms.',
    summary: "Fictional planning examples only. The fund share is fixed at 10% of the fees InnMetric receives; the other inputs are assumptions.",
  },
];

export const questions: { title: string; answer: string; target: SectionId }[] = [
  { title: 'What financial and operational commitments are expected from the Department?', answer: "The Department pays AED 0. It is asked to name a liaison and a finance contact, introduce volunteer hotels, share monthly market statistics, carry out the independent review and hold the fund account: about 30 hours across the pilot plus the agreed review scope.", target: 'team' },
  { title: 'Can the pilot launch without a financial commitment from the Department?', answer: 'Yes. InnMetric funds its own delivery. Each hotel’s first 45 days are free. If the Department prefers an external reviewer, InnMetric pays the fee.', target: 'team' },
  { title: 'What is InnMetric’s revenue model?', answer: `${paidService} ${paidServiceTerms}`, target: 'commercial' },
  { title: 'How will revenue gain be measured, monitored and independently verified?', answer: `${revenueFormula} Hotel finance reconciles every month. ${reviewerPolicy}`, target: 'verification' },
  { title: 'What legal and financial framework would govern the fund?', answer: `${supplierFund} ${supplierFundTerms} ${proposedFundAccrual} ${pendingFundCustody} ${fundDecisionOwner}`, target: 'commercial' },
  { title: 'Has this model succeeded in another tourism destination?', answer: 'The combined model has not been implemented in any destination. Fujairah would be the first pilot if approved. The evidence annex lists checked sources for individual building blocks.', target: 'implementation' },
  { title: 'How will hotel and customer data be protected?', answer: 'Before any live access, each hotel signs the data schedule. No guest identifiers, least privilege, MFA, encryption, access logs and documented revocation and deletion. Hotel data stays in the UAE.', target: 'data' },
  { title: 'What outcomes and KPIs should the Department expect?', answer: 'Nine pilot measures with proposed targets: booking faults found and fixed, direct and outside-control sales share, recovered bookings, selling costs, market-adjusted revenue gain, reconciliation and continuation. Once the account is open, AED transferred to the fund and AED paid to eligible suppliers.', target: 'kpis' },
];

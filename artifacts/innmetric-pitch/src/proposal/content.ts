import { approvedExampleText, subscriptionPriceText } from './calculator.ts';
import { buildingBlockEvidence } from './evidence.ts';
import { deepWorkCapacity, programmeDays } from './wave-plan.ts';

export type SectionId = 'roadmap' | 'implementation' | 'timeline' | 'team' | 'commercial' | 'data' | 'measurement' | 'verification' | 'kpis' | 'benefits' | 'questions' | 'calculator';
export interface Card { label?: string; title: string; bullets: string[] }
export interface ProposalTable { title: string; headers: string[]; rows: string[][]; rowLinks?: readonly (string | undefined)[] }
export interface Section {
  id: SectionId; label: string; group: string; eyebrow: string; title: string; summary: string;
  cards?: Card[]; table?: ProposalTable; tables?: ProposalTable[]; note?: string;
}

export const freeDays = programmeDays;
export const paidService = "InnMetric takes 0% of verified commission savings. After the free programme, hotels may choose a subscription, revenue optimisation (RevOps), both or neither. The RevOps performance fee is an uncapped 10% of eligible additional room revenue attributable to the agreed work.";
export const paidServiceTerms = `${subscriptionPriceText} Subscription is invoiced monthly in advance and excludes RevOps.`;
export const supplierFund = "InnMetric allocates 10% of each collected subscription, RevOps-only onboarding and RevOps performance fee to the proposed fund. Only cleared ex-VAT receipts count, net of credits and refunds. Savings, government taxes and supplier invoices are excluded. Hotels pay nothing extra and the Department contributes AED 0.";
export const supplierFundTerms = "The proposed holder is the Department, in a separate account. A neutral custodian such as a bank or trust is a fallback only if the Department cannot hold the account.";
const proposedFundAccrual = "Ledger allocation is recorded when payment clears, not when invoiced. Credits and refunds reduce the allocation at the same 10% rate. Nothing accrues during the free pilot.";
const pendingFundCustody = "Ledger allocations are not spendable cash. If no authorised account opens within 12 months of the first allocation, the proposed fallback is for InnMetric to pay eligible local supplier invoices for work chosen by the hotels and report every payment quarterly. This requires written agreement on the rules; neither InnMetric nor its partners can receive payment through this route. The Department’s legal and finance teams may direct otherwise in writing.";
const fundDecisionOwner = "Once the account is open InnMetric transfers the cleared balance, then pays each quarter within 30 days of quarter end with a fund statement by hotel size band and fee stream.";
const reviewerPolicy = "InnMetric asks the Department to carry out the independent review through its own team or a government body it names. If the Department prefers an external reviewer, InnMetric pays the fee and the scope is agreed in writing first.";
const revenueFormula = "Monthly revenue gain = net room revenue − baseline revenue × (1 + Fujairah market change). Net room revenue excludes VAT and government taxes and fees. Use the previous complete month if season and event status match. Otherwise use the same month or event period last year. An alternative is to exclude event days from both sides if that produces a fair comparison. Adjust either baseline for the Fujairah market change over the matching periods.";
const savingsDefinition = "Saving = c × S − C for each OTA channel. c is its baseline commission rate, S is current eligible sales after cancellations and C is actual commission paid, reconciled to OTA invoices and net of rebates. This excludes channel-mix changes; log agreed rate changes. InnMetric takes 0% of verified commission savings.";
const onboardingTerms = "RevOps-only has no monthly subscription. It has a one-off onboarding fee of half the monthly subscription for the hotel’s room band and a minimum term of three months. Onboarding is credited against later performance fees and is not refunded if no performance fee ever becomes due.";
const performanceBilling = "Every three months, calculate the performance fee on cumulative engagement gain after hotel finance signs the monthly reports and, where independent review applies, the reviewer reproduces the claim. Negative months offset positive ones; no performance fee is due while cumulative gain is zero or negative.";
const savingsReview = "Hotel finance signs savings reports without waiting for independent review. The authorised reviewer may reproduce them on request with the hotel’s cost-review permission.";
const kpiHeaders = ['Measure', 'Count or numerator', 'Denominator', 'Proposed target', 'When and owner'];

export const sections: Section[] = [
  {
    id: 'roadmap', label: 'Roadmap', group: 'The programme', eyebrow: 'Preliminary proposal',
    title: 'A common 45-day hotel pilot at AED 0 public cost',
    summary: "InnMetric proposes one common 45-day free programme for Fujairah hotels starting on Day 1 (the Department's agreed operational start) and closing on Day 45. The Department pays AED 0. Participation is voluntary with wide outreach and no pre-announced hotel quota; each hotel controls its own access and repair permissions and chooses separately after Day 45 whether to buy any paid service. By Day 45 management receives an aggregate readout, completed reports and outstanding actions. This is a preliminary proposal for discussion; nothing in it is signed or binding.",
    cards: [
      { title: 'Proposed Department decision', bullets: ['Give the go-ahead on Day 0 and agree the Day 1 start, outreach priorities and report format.', 'Name a liaison and finance contact, introduce interested hotels and share available monthly statistics under agreed terms.', 'Review priorities during the pilot and decide next steps at the Day 45 management readout.'] },
      { title: 'Common 45-day offer and hotel choice', bullets: ['One shared 45-day free window from Day 1 to Day 45 across Fujairah hotels; a late introduction does not reset the clock or start paid service automatically.', 'Individual hotel permission controls every data check and repair. A hotel needing no repairs may still receive a short review.', 'After Day 45, no automatic conversion: each hotel may choose a base subscription, optional RevOps, both or neither.'] },
      { title: 'Day-45 deliverable', bullets: ['Aggregate management readout covering distinct hotels reached, demos or introductory reports delivered, permissioned deeper work, approved repairs and passed retests.', 'Completed individual hotel reports and a clear list of outstanding actions and vendor follow-ups.', 'Early Day 45 observations cannot become final financial results; paid revenue claims follow a separate conditional timeline.'] },
      { title: 'Pilot commitments vs later partnership', bullets: ['Pilot: AED 0 Department funding plus practical liaison support (finance contact, introductions, working-review feedback and available statistics under agreed terms).', 'Later institutional partnership (separate future discussions): legal entity or agency structure, accounting, tax or e-invoicing support, awareness, branding or commissioned projects.', 'Pricing for any future institutional work is a separate commercial discussion subject to scope, budget, authority and a separate agreement.'] },
    ],
    note: 'Invitation to shape the launch timetable: confirm Day 1 operational start, priority hotel segments and outreach pacing before launch. Use the routes above to inspect Implementation, Timeline, Responsibilities, Fujairah Benefits and all eight Q&As.',
  },
  {
    id: 'implementation', label: 'Implementation Plan', group: 'The programme', eyebrow: 'Pilot delivery',
    title: 'From outreach and approved fixes to a Day 45 readout',
    summary: "Outreach, short reviews and deeper work overlap within one shared 45-day free pilot. Paid work follows on a separate timeline only for hotels that accept it in writing.",
    table: { title: 'Pilot work and decision owners', headers: ['Work', 'Owner', 'Deliverable and gate'], rows: [
      ['Mobilisation and outreach', 'Department liaison and InnMetric', 'Agree priority hotels, permission templates and Day 45 report format. Department introductions do not commit any hotel.'],
      ['Short reviews', 'Hotel chooses whether to meet; InnMetric reviews', 'Any interested hotel can get a free demo, short audit or introductory report even if it buys nothing later. Check public booking paths, rates, availability and listings only. Give each hotel met a written review.'],
      ['Deeper work', 'Hotel approves every change; InnMetric delivers', `A hotel requests it, makes staff time available and signs the scope and separate data permission. Hotel finance signs the baseline before fixes. Each change needs written approval and is reversible and retested. Up to ${deepWorkCapacity} hotels at once; queue other requests as capacity frees up or after Day 45. The Department can guide priorities at mobilisation.`],
      ['Day 45 management review', 'InnMetric reports; the Department decides next steps', 'Present recurring issues, completed checks, declined or unavailable cases with reasons and recommended next steps. Keep the readout separate from later paid outcomes.'],
    ] },
    cards: [
      { title: 'Who can join', bullets: ['Any interested Fujairah hotel can request a short review. There is no quota for introductions or short reviews.', 'A hotel introduced late receives an introduction and a short review within the remaining days. There is no new 45-day window and no automatic Day 46 invoice.'] },
      { title: 'Evidence annex and boundaries', bullets: ['The combined programme has not been implemented in any destination. Fujairah would be the first and the pilot would establish its own measured baseline.', 'The annex supports individual building blocks only and does not predict Fujairah results. The proposal’s source review is dated 27 November 2026; Expedia, HotelRunner, D-EDGE and HOTREC were rechecked on 6 December 2026.', 'All worked numbers are synthetic. No claim is made of government approval, tax record access or an operational AI integration.'] },
    ],
    tables: [{ title: 'Evidence annex: building blocks only', headers: ['Source', 'Source type', 'Finding', 'Limitation'], rows: buildingBlockEvidence.map(([name, type, finding, limit]) => [name, type, finding, limit]), rowLinks: buildingBlockEvidence.map((entry) => entry[4]) }],
  },
  {
    id: 'timeline', label: 'Timeline', group: 'The programme', eyebrow: '03 / Schedule',
    title: "One common 45-day calendar.\nSeparate paid continuation.",
    summary: 'Day 0 is the Department’s go-ahead. The free programme runs from Day 1 to Day 45 with overlapping workstreams and no fixed waves. Timing is proposed and can be adjusted with the Department.',
  },
  {
    id: 'team', label: 'Responsibilities', group: 'The programme', eyebrow: 'People and decisions',
    title: 'Who approves the work and who carries it',
    summary: "The Department sets priorities and decides next steps, review and custody. Hotels control access and approve every change. InnMetric funds and delivers the pilot and makes no decisions on behalf of either party.",
    table: { title: 'Decision owners and pilot commitments', headers: ['Party', 'Responsibilities', 'Time expected (estimate)'], rows: [
      ['Department liaison', 'Agrees the timeline, introduces interested hotels and guides priorities and Day 45 decisions.', 'About 1 to 2 hours per week plus the Day 45 meeting; about 10 to 15 hours total.'],
      ['Department finance contact', 'Shares available statistics and discusses custody and review.', 'A few hours.'],
      ['Hotels: short reviews', 'Meet InnMetric and read the review. No private data access.', 'About 1 to 2 hours per hotel.'],
      ['Hotels: deeper work', 'Sign scope and data permission, share records, approve each change and have finance sign the baseline.', 'About 8 to 12 hours per hotel across finance and operations.'],
      ['InnMetric', 'Funds and delivers outreach, reviews, baselines, approved repairs, retests and the Day 45 report with its own team. No operational AI integration is required.', 'About 1 working day per review and 6 to 8 working days per deeper case.'],
    ] },
    cards: [
      { title: 'Contacts and kickoff', bullets: ['InnMetric’s Co-founder and Hotel Distribution Lead and Co-founder and Product Operations Lead can be reached at hello@innmetric.com.', 'After the Department’s review, we can meet online or in person.', 'Each party names a deputy at kickoff.'] },
      { title: 'Separate future partnership', bullets: ['Agree scope, budget, purchasing route, responsibilities and authority separately. An agency or subsidiary would need its own terms. No sponsorship, appointment, open fund account or right to invoice without a contract is implied.'] },
    ],
    tables: [
      { title: 'What we need from the Department', headers: ['Request', 'Why', 'When'], rows: [
        ['Go-ahead, liaison and finance contact', 'Mobilise the shared pilot.', 'Confirm contacts before Day 0; give go-ahead on Day 0.'],
        ['Introductions to interested hotels', 'A hotel decides for itself whether to participate.', 'Days 1 to 30, with initial outreach on Days 1 to 10.'],
        ['Feedback on priorities, timing and report format', 'Make the Day 45 report useful to management.', 'Day 0 and during the pilot.'],
        ['Monthly Fujairah hotel occupancy and revenue for the last 24 months, where held', 'Confirm seasons and estimate market change over comparable periods.', 'Before paid services start.'],
        ['Discussion of independent review and custody', 'Decide which claims require review, who reviews and whether the Department can hold the fund.', 'Before the first paid service.'],
        ['Guidance on contracting entity and licence', 'Name the local entity and licence before contracting.', 'Before the first hotel agreement.'],
        ['Preferred proposal format, template or language', 'Adapt the proposal to the Department’s preference.', 'Any time.'],
      ] },
      { title: 'Possible later partnership, not part of the pilot', headers: ['Support we might request', 'Services we could provide', 'Possible routes'], rows: [
        ['Local entity and licensing guidance; finance, accounting, tax and e-invoicing contacts.', 'Hotel training, awareness, online branding and positioning or defined communications and technology work.', 'Introductions, in-kind support, approved cost sharing or procurement of a defined service against an invoice.'],
      ] },
    ],
  },
  {
    id: 'commercial', label: 'Commercial Terms', group: 'Terms & evidence', eyebrow: '05 / Commercial terms',
    title: "45 days free. Separate service choice after Day 45.",
    summary: `The Department pays AED 0. The common 45-day free programme carries no service fee, performance fee or fund allocation. ${paidService}`,
    cards: [
      { label: 'Days 1 to 45', title: 'AED 0 common free programme', bullets: ['No service charge, performance fee or fund allocation for participation during the common 45-day window.', 'A late introduction shares the same Day 45 close and never triggers automatic paid service.', 'A hotel may withdraw in writing and revoke data access at any time.'] },
      { label: 'Option A', title: 'Subscription only', bullets: [paidServiceTerms, 'Includes a booking-path audit, approved repairs, monitoring, a monthly report and a scan for sales outside the hotel’s control. No performance fee.'] },
      { label: 'Option B', title: 'RevOps only', bullets: [onboardingTerms, 'RevOps requires a separate written service choice and permission. The hotel approves pricing and restrictions, channel mix and OTA programmes, direct and metasearch campaigns, offers and packages. Each approved action goes in the signed intervention log.', 'The hotel pays advertising and OTA programme fees directly. They are not part of InnMetric’s fees.', performanceBilling] },
      { label: 'Option C', title: 'Subscription and RevOps', bullets: ['The monthly subscription plus the performance fee under the same evidence and billing rules. No separate onboarding fee.'] },
      { title: 'Contracting', bullets: ['Each hotel signs separately with InnMetric. Confirm the Fujairah contracting entity and licence with Department guidance before the first hotel agreement. Initial outreach and public reviews do not depend on that agreement.'] },
      { label: 'Local supplier fund', title: '10% of cleared fees', bullets: [supplierFund, proposedFundAccrual, fundDecisionOwner] },
      { title: 'Proposed custody and governance', bullets: [supplierFundTerms, pendingFundCustody, 'Agree eligibility, conflicts, written transfer instructions, delivery acceptance, settled-payment reporting and audit rights before any transfer. The authorised body selects providers, accepts delivery and approves payment.'] },
    ],
    note: approvedExampleText,
  },
  {
    id: 'data', label: 'Data & Security', group: 'Terms & evidence', eyebrow: '06 / Data & security',
    title: 'Hotel-approved access.\nNo guest identifiers.',
    summary: 'No live access until each hotel signs its data schedule and purpose-specific permission. Hotel data stays in the UAE. All proposal examples use synthetic data only.',
    table: { title: 'Data annex · approved inputs and purpose', headers: ['Field group', 'Purpose'], rows: [
      ['Channel or agency and source market', 'Compare channel mix and identify changes in outside-control sales.'],
      ['Booking and stay dates, room type and rate plan or promotion', 'Align comparable completed stays and document timing, inventory or offer changes.'],
      ['Completed nights, net room revenue and selling costs', 'Reconcile to hotel finance and OTA invoices for savings and revenue measures.'],
      ['Guest identifiers, payment details and free text', 'Not collected or accessed.'],
    ] },
    cards: [
      { title: 'Access and consent', bullets: ['Written, purpose-specific hotel permission for a redacted summary export or a restricted read-only connection with a named account. No shared or stored website credentials.', 'A successful access-separation test before any live access. Missing permission or records display "not available".'] },
      { title: 'Separation and aggregate reporting', bullets: ['Each hotel sees its own data. The Department receives aggregates unless the hotel authorises hotel-level disclosure in writing.', 'Named accounts, least privilege, MFA, encryption in transit and at rest and access logs. Approved vendors and reviewers get only authorised access or redacted evidence.'] },
      { title: 'Hosting and incident response', bullets: ['Source records stay with each hotel. Programme data InnMetric does not need to keep is held by the Department on its own infrastructure or in a UAE cloud region it chooses. List processors in the signed data schedule before access. No move to a new provider or region without written hotel consent.', 'InnMetric restricts access at once and notifies the hotel’s authorised contact within 24 hours of confirming a breach, informing the Department if programme data is affected.'] },
      { title: 'Revocation, deletion and boundaries', bullets: ['A hotel can revoke access at any time. InnMetric disables credentials, stops collection and deletes working extracts within 30 days, confirming in writing.', 'Delete working extracts within 90 days of closeout. Keep redacted evidence packs and signed worksheets for audit for 24 months, then delete them unless the hotel requests earlier deletion.', 'UAE Federal Decree-Law No. 45 of 2021 and any further Department or hotel requirements apply. All examples are synthetic.'] },
    ],
  },
  {
    id: 'measurement', label: 'Measurement', group: 'Terms & evidence', eyebrow: '07 / Measurement',
    title: 'Savings and extra room revenue\nare measured separately.',
    summary: 'Hotel finance measures savings and room revenue gain monthly. The hotel and the Department approve the written formulas before comparison. Use only consenting hotels’ statements, OTA invoices, settled sales, eligible channel volumes and comparable periods. Report negative and missing results.',
    table: { title: 'Proposed comparison periods', headers: ['Period', 'When', 'Basis'], rows: [
      ['Peak', 'November to March', 'Published travel guidance; confirm with Department occupancy data.'],
      ['Shoulder', 'April and October', 'Same provisional basis.'],
      ['Off season', 'May to September', 'Same provisional basis.'],
      ['Separate event periods', 'Ramadan, Eid al-Fitr, Eid al-Adha, UAE National Day, New Year week, school holidays and major Fujairah events', 'Confirm dates annually with the Department, including moving holidays.'],
    ] },
    cards: [
      { label: 'Commission savings · 0% fee', title: 'Expected vs actual commission', bullets: [savingsDefinition, 'Hotels can give narrower cost-review permission without buying RevOps.', 'Worked example: 15% × AED 200,000 is AED 30,000 expected versus AED 26,000 actual, leaving AED 4,000 to substantiate with OTA invoices. The InnMetric fee is AED 0.'] },
      { label: 'Extra room revenue · RevOps', title: 'Market-adjusted comparison', bullets: [revenueFormula, 'Show completed nights and ADR separately. Only gain attributable to the signed intervention log counts. Without a fair comparator, no fee is billed.'] },
      { title: 'Guardrails and evidence window', bullets: ['No claim if completed room nights or net room revenue after selling costs fell against the adjusted baseline.', 'Use at least three complete post-repair months and reconcile at least 95% of eligible net room revenue to hotel finance each billed month. Day 45 observations cannot become final financial results.'] },
      { title: 'Settlement and corrections', bullets: ['Count completed stays in the month of the stay. Reconcile late cancellations, no-shows, refunds, chargebacks and OTA invoice corrections in the next period. Credit overbilling or add underbilling to the next invoice.', 'Correct differences below 2% of the month’s eligible revenue in the next reconciliation without a formal dispute.', performanceBilling] },
      { title: 'Disputes', bullets: ['A hotel can dispute a report within 15 days. Both sides review it within 10 working days. Invoice the undisputed part only; the disputed part waits for resolution.', 'The agreed independent reviewer decides unresolved disputes from the evidence pack. The hotel finance ledger is the source for revenue and OTA invoices are the source for commission.'] },
      { title: 'Public statistics and optional tax cross-check', bullets: ['Where the Department confirms availability and the hotel consents, declared monthly sales for municipal fees may corroborate the sales behind a comparison. Tax receipts alone cannot establish hotel gain, savings or causation.', 'The Fujairah Statistics Centre’s 2024 tourism aggregates describe the emirate, not individual hotels. The proposed reference for revenue by type and establishment class is table 12-9 (printed page 229), subject to reference confirmation.', 'InnMetric does not claim tax record access, compute a tax payment or forecast tax receipts.'] },
    ],
    note: savingsReview,
  },
  {
    id: 'verification', label: 'Verification', group: 'Terms & evidence', eyebrow: '08 / Verification',
    title: 'Hotel finance signs first.\nIndependent review applies where agreed.',
    summary: 'Hotel finance signs monthly results against source records. Where independent review applies, the performance invoice waits for the agreed reviewer to reproduce the claim.',
    table: { title: 'Evidence status ladder', headers: ['Status', 'Required evidence', 'Use and boundary'], rows: [
      ['Unavailable', 'No permission, no usable comparator at all or insufficient data for a financial comparison.', 'Retests and observations only; not billed.'],
      ['Indicative', 'Records allow a directional result but the window is too short, the comparator is not fair or reconciliation is below 95%.', 'Reported; not billed.'],
      ['Evidenced', 'Required window, fair comparison and reconciliation met; hotel finance signed and exceptions were reviewed.', 'Can support the performance fee where independent review does not apply. Where it applies, keep the invoice on hold pending review.'],
      ['Independently verified', 'Evidenced and reproduced by the agreed independent reviewer using the redacted source pack.', 'Supports the performance fee where review applies.'],
    ] },
    cards: [
      { title: 'Review chain for RevOps and savings', bullets: ['InnMetric assembles the signed intervention log, baseline, seasonal and market adjustments, finance sign-off and redacted evidence pack.', 'Hotel finance reconciles eligible revenue, OTA invoices and commissions to source records.', savingsReview] },
      { title: 'Reviewer and permissions', bullets: [reviewerPolicy, 'Only a reproduced result may be called independently verified. If required review fails, withdraw the claim from billing or credit any amount already billed and correct the fund ledger.'] },
    ],
  },
  {
    id: 'kpis', label: 'KPIs', group: 'Terms & evidence', eyebrow: '09 / Pilot measures',
    title: 'Six pilot measures.\nSeven post-pilot measures.',
    summary: 'Track introductions, reviews, approved interventions, outcomes and paid choices separately. Targets are proposals, open to Department feedback at mobilisation. Report reasons for missed targets, declines and unavailable cases as well as negative and missing results. A zero denominator is not applicable.',
    tables: [
      { title: 'Six pilot measures', headers: kpiHeaders, rows: [
        ['Introductions', 'Hotels introduced by the Department', 'Hotels on the Department’s list', 'Reported only', 'Day 45 · Department and InnMetric'],
        ['Short reviews', 'Written reviews delivered', 'Introduced hotels that accepted a meeting', 'At least 80%', 'Day 45 · InnMetric'],
        ['Requests for deeper work', 'Hotels that asked for deeper work and granted permission', 'Hotels reviewed', `Reported only; at most ${deepWorkCapacity} in deeper work at once`, 'Day 45 · InnMetric'],
        ['Fix rate', 'Approved changes passing retest', 'Approved findings', 'At least 80% by Day 45', 'Day 45 · InnMetric'],
        ['Declined or unavailable', 'Hotels that declined or could not take part, with reasons', 'Hotels introduced', 'Reported only', 'Day 45 · InnMetric'],
        ['Paid choices', 'Separate counts for subscription only, RevOps only and both', 'Hotels offered a paid service', 'Reported only; no paid start before the pilot closes', 'Days 45 and 90 · InnMetric'],
      ] },
      { title: 'Seven post-pilot measures for paid hotels', headers: kpiHeaders, rows: [
        ['Verified outcomes', 'Revenue claims labelled Evidenced or Independently verified', 'RevOps hotels with three complete months', 'Reported only', 'Monthly · hotel finance and reviewer'],
        ['Reconciliation', 'Reconciled eligible revenue', 'Eligible revenue', 'At least 95% in every billed month', 'Monthly · hotel finance'],
        ['Guardrails', 'Billed claims failing a guardrail', 'All billed claims', 'Zero', 'Monthly · InnMetric and reviewer'],
        ['Direct share', 'Direct completed nights', 'All eligible completed nights', 'Up at least 2 percentage points against the fair baseline by month 6 in at least half of RevOps hotels', 'Monthly · InnMetric'],
        ['Selling-cost ratio', 'Eligible selling costs', 'Eligible net room revenue', 'No rise against the fair baseline in at least three-quarters of subscription hotels', 'Monthly · hotel finance'],
        ['Recovered bookings', 'Documented recoveries after a confirmed fault, excluding cancellations and duplicates', 'Hotels with a confirmed fault', 'At least one in each', 'Monthly · InnMetric'],
        ['Savings reported', 'Hotels with savings reported under the formula', 'Hotels granting cost-review permission', 'Reported only; no fee', 'Monthly · hotel finance'],
      ] },
    ],
    cards: [
      { title: 'Reading the reports', bullets: ['Count unique reach in the pilot. Record approved interventions separately from accepted paid services and financial outcomes.', 'Review the monthly post-pilot measures about six months after the pilot. Day 45 paid choices are a snapshot, not consent to start paid work early.'] },
      { title: 'Fund measures · once account is open', bullets: ['Report AED transferred, AED paid to eligible local suppliers and the number of suppliers paid. The Department reconciles them to bank records and keeps cash transfers separate from ledger allocations.', 'No fund target applies during the pilot. If an authorised direct-pay route applies, report every such payment quarterly.'] },
      { title: 'Decision outcomes', bullets: ['Continue or expand only when evidence is sufficient and agreed with the Department.', 'Repeat a bounded check where evidence is incomplete. Stop if targets are missed or material harm persists.'] },
    ],
  },
  {
    id: 'benefits', label: 'Fujairah Benefits', group: 'The decision', eyebrow: 'Fujairah’s tourism sector',
    title: 'Which recurring problems can Fujairah address?',
    summary: "These are hypotheses to test, not benefits already observed or promised.",
    table: { title: 'Fujairah outcomes and how to test them', headers: ['Outcome', 'Hypothesis', 'How it is measured', 'Owner and timing'], rows: [
      ['Tourism digital transformation', 'Hotels share fixable booking and listing faults.', 'Count faults found, fixed and retested and identify recurring issues.', 'InnMetric · Day 45'],
      ['Hotel revenue optimisation', 'Hotels choosing RevOps after fixes may beat their fair baseline.', 'Eligible attributable gain and direct booking share.', 'Hotel finance and reviewer · monthly after the pilot'],
      ['Economic sustainability', 'Hotels may reduce commission without losing sales.', 'Savings under the channel-by-channel formula, reported at 0% fee.', 'Hotel finance · monthly after the pilot'],
      ['Local supplier work', 'Common needs may become paid work for local suppliers.', 'AED paid to eligible suppliers and accepted jobs.', 'Department · once the account opens'],
    ] },
    cards: [
      { title: 'From hotel need to local supplier work', bullets: ['For example, reviews may show that several hotels need new booking-page photos or content, a website update or a safer booking engine. InnMetric documents the needs and options. Any new data source or AI workflow requires separate hotel permission.', 'Subject to agreed rules and authority, the Department could pay an eligible invoice, subsidise part of a hotel-paid invoice, make a small grant against an agreed result or commission shared training. PR, content, software and cybersecurity are illustrative uses, not approved spending.', 'InnMetric and any partner disclose a bid interest. The authorised Department decision-maker selects the supplier, accepts delivery and approves payment. InnMetric takes no supplier commission. Neither InnMetric nor its partners may be paid through the proposed 12-month fallback.'] },
      { title: 'Fund scale, not a target', bullets: ['Four mid-band subscriptions for six months would allocate AED 7,308. At the same size band, 34 hotels for 12 months would allocate AED 124,236, an illustrative upper bound. Add 10% of any collected eligible RevOps fees; there is no pilot fund target.'] },
    ],
    tables: [{ title: 'Illustrative market arithmetic, not a forecast', headers: ['Input', 'Value', 'Source or basis'], rows: [
      ['Hotel inventory in 2025', '34 hotels and more than 5,000 rooms', 'Fujairah Statistics Centre, as reported by Gulf News.'],
      ['Average daily rate', 'AED 433', 'Cavendish Maxwell, as reported by TradeArabia.'],
      ['Occupancy', '60% to 75%', 'Illustrative assumption, not measured pilot occupancy.'],
      ['Annual room revenue', 'About AED 474 to 593 million; 1% is about AED 4.7 to 5.9 million', 'Arithmetic using 5,000 rooms × AED 433 × 365 days × assumed occupancy.'],
    ] }],
  },
  {
    id: 'questions', label: 'Questions & Answers', group: 'The decision', eyebrow: '11 / Direct answers',
    title: 'The questions.\nThe short answers.',
    summary: 'Eight Department questions in order, with links to the relevant proposal sections.',
  },
  {
    id: 'calculator', label: 'Scenario Calculator', group: 'The decision', eyebrow: '12 / Presentation tool',
    title: 'Change the assumptions.\nNot the proposed terms.',
    summary: "Compare paid service choices for one fictional hotel. The proposed fund allocation is 10% of cleared subscription, RevOps-only onboarding and performance receipts.",
  },
];

export const questions: { title: string; answer: string; target: SectionId }[] = [
  {
    title: 'What financial and operational commitments are expected from the Department?',
    answer: "The Department pays AED 0. We ask for a liaison, a finance contact, hotel introductions, feedback on priorities and timing, available statistics and a discussion of independent review and fund custody. Any later partnership is scoped and budgeted separately.",
    target: 'team',
  },
  {
    title: 'What is InnMetric’s revenue model and what percentage of verified savings does it take?',
    answer: paidService,
    target: 'commercial',
  },
  {
    title: 'How are financial savings measured, monitored and independently verified?',
    answer: `Compare eligible OTA sales and commission monthly under a written formula approved in advance, using a fair seasonal comparison. ${savingsReview} RevOps is measured separately and waits for independent reproduction where required.`,
    target: 'measurement',
  },
  {
    title: 'What legal and financial framework would govern the management and allocation of the collected funds?',
    answer: 'InnMetric records 10% of cleared eligible fees in a separate ledger. The proposed Department account would receive quarterly transfers under written eligibility, conflict and payment controls, subject to Department legal and finance advice.',
    target: 'commercial',
  },
  {
    title: 'Has this model succeeded in another tourism destination?',
    answer: 'Not as a combined programme. Fujairah would be the first pilot. The annex shows evidence for individual building blocks only and does not predict Fujairah results.',
    target: 'implementation',
  },
  {
    title: 'Can the pilot launch without a financial commitment from the Department?',
    answer: 'Yes. InnMetric funds its own delivery throughout the shared 45-day pilot. No Department payment, subsidy or paid service commitment is required.',
    target: 'team',
  },
  {
    title: 'How will hotel and customer data be protected?',
    answer: 'Hotel permission comes first. We do not collect guest identifiers. Hotel data stays in the UAE. Access is restricted, retention is limited and exit is documented in writing.',
    target: 'data',
  },
  {
    title: 'What outcomes and KPIs should the Department expect?',
    answer: 'Six pilot measures and seven post-pilot measures separate introductions, work delivered, paid choices and outcomes. Each has a denominator, date and owner. Targets are proposals, not promises.',
    target: 'kpis',
  },
];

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
export const paidService = "InnMetric takes 0% of verified commission savings. After the free programme, hotels may choose a subscription, an optional revenue optimisation service or both. InnMetric sets aside 10% of collected subscription fees for the proposed Department fund. For a hotel that chooses revenue optimisation, the performance fee is 10% of verified additional room revenue attributable to the agreed work. Half of the collected performance fee goes to the fund.";
export const paidServiceTerms = "Base subscription monthly fees excluding VAT (RevOps excluded): AED 2,016 for 1 to 49 rooms; AED 3,045 for 50 to 149 rooms; AED 4,587 for 150 to 300 rooms; AED 6,423 for more than 300 rooms. Optional RevOps carries a 10% performance fee on verified additional room revenue; no separate fixed RevOps-only charge has been provided.";
export const supplierFund = "The proposed fund comes from InnMetric's own cleared ex-VAT receipts: 10% of collected subscription fees and 50% of collected RevOps performance fees. Neither percentage is applied to the same receipt. Hotel tax, supplier invoice value and commission savings are excluded. Hotels pay nothing extra and the Department contributes AED 0.";
export const supplierFundTerms = "Holder: the Department, in a separate account. A neutral custodian is a fallback only if the Department cannot hold the account. Permanent non-opening disposition and fixed-fee-only transfer review are flagged for agreement.";
const proposedFundAccrual = "Nothing accrues during the common 45-day free programme. From a hotel's first paid month InnMetric records 10% of cleared ex-VAT subscription receipts and 50% of cleared ex-VAT RevOps performance fees in a separate ledger. A refund or credit adjusts the ledger at the original stream's share (10% for subscription; 50% for RevOps).";
const pendingFundCustody = "Until the Department's fund account opens, ledger allocations stay separate from cash. They are not spent or counted as fund cash and are released only on the Department's written instruction.";
const fundDecisionOwner = "Once the account is open InnMetric transfers the cleared balance, then pays each quarter within 30 days of quarter end with a fund statement by hotel size band and fee stream.";
const reviewerPolicy = "InnMetric asks the Department to carry out the independent review through its own team or a government body it names. If the Department prefers an external reviewer, InnMetric pays the fee and the scope is agreed in writing first.";
const revenueFormula = "Extra room revenue = net room revenue for the month less the baseline × (1 + Fujairah market change). The baseline is the same month of the prior year; the previous month is used only if the hotel has no prior-year record and both months fall in the same season (October to April or May to September). Net room revenue excludes VAT and taxes or fees collected for government.";
const savingsDefinition = "Commission savings are verified reductions in OTA selling costs compared with prior comparable months or years, reconciled between hotel finance statements, OTA invoices, eligible sales and actual commission. InnMetric takes 0% of verified commission savings.";

export const sections: Section[] = [
  {
    id: 'roadmap', label: 'Roadmap', group: 'The programme', eyebrow: 'Preliminary proposal',
    title: 'A common 45-day hotel pilot at AED 0 public cost',
    summary: "InnMetric proposes one common 45-day free programme for Fujairah hotels starting on Day 1 (the Department's agreed operational start) and closing on Day 45. The Department pays AED 0. Participation is voluntary with wide outreach and no pre-announced hotel quota; each hotel controls its own access and repair permissions and chooses separately after Day 45 whether to buy any paid service. By Day 45 management receives an aggregate readout, completed reports and outstanding actions. This is a preliminary proposal for discussion; nothing in it is signed or binding.",
    cards: [
      { title: 'Proposed Department decision', bullets: ['Agree Day 1 operational start and shape the launch timetable and outreach priorities with InnMetric.', 'Name a liaison and a finance contact, facilitate hotel introductions and share available monthly Fujairah hotel statistics under agreed terms.', 'Review priorities at the Days 6 to 35 working review and decide next steps at the Day 45 management readout.'] },
      { title: 'Common 45-day offer and hotel choice', bullets: ['One shared 45-day free window from Day 1 to Day 45 across Fujairah hotels; a late introduction does not reset the clock or start paid service automatically.', 'Individual hotel permission controls every data check and repair. A hotel needing no repairs may still receive a short review.', 'After Day 45, no automatic conversion: each hotel may choose a base subscription, optional RevOps, both or neither.'] },
      { title: 'Day-45 deliverable', bullets: ['Aggregate management readout covering distinct hotels reached, demos or introductory reports delivered, permissioned deeper work, approved repairs and passed retests.', 'Completed individual hotel reports and a clear list of outstanding actions and vendor follow-ups.', 'Early Day 45 observations cannot become final financial results; paid revenue claims follow a separate conditional timeline.'] },
      { title: 'Pilot commitments vs later partnership', bullets: ['Pilot: AED 0 Department funding plus practical liaison support (finance contact, introductions, working-review feedback and available statistics under agreed terms).', 'Later institutional partnership (separate future discussions): legal entity or agency structure, accounting, tax or e-invoicing support, awareness, branding or commissioned projects.', 'Pricing for any future institutional work is a separate commercial discussion subject to scope, budget, authority and a separate agreement.'] },
    ],
    note: 'Invitation to shape the launch timetable: confirm Day 1 operational start, priority hotel segments and outreach pacing before launch. Use the routes above to inspect Implementation, Timeline, Responsibilities, Fujairah Benefits and all eight Q&As.',
  },
  {
    id: 'implementation', label: 'Implementation Plan', group: 'The programme', eyebrow: 'Pilot delivery',
    title: 'From outreach and approved fixes to a Day 45 readout',
    summary: "One common 45-day free sequence for outreach, demos, introductory reports and permissioned repairs, followed by a separate conditional path only for hotels that choose paid continuation.",
    table: { title: 'Implementation sequence and owners', headers: ['Stage', 'Proposed timing and owner', 'Deliverable and gate'], rows: [
      ['1. Launch and outreach start', 'Days 1 to 5 (proposed); Department liaison and InnMetric', 'Day 1 agreed; launch timetable, introductions and permissions set; wide outreach begins with no pre-announced quota.'],
      ['2. Outreach, demos and permissioned work', 'Days 6 to 35 (proposed); InnMetric with consenting hotels', 'Demos and introductory reports delivered; permissioned diagnosis and approved repairs where capacity allows. Working review invites the Department to suggest priorities.'],
      ['3. Reports and management readout', 'Days 36 to 45 (proposed); InnMetric and the Department', 'Available reports completed; aggregate management readout and outstanding actions delivered by Day 45. Department decides next steps.'],
      ['4. Conditional paid continuation', 'After Day 45 (separate timeline); consenting hotels and InnMetric', 'Starts only on a hotel’s separate written choice of subscription, RevOps or both. Proposed RevOps claims need at least three complete post-repair months and 95% finance reconciliation.'],
    ] },
    cards: [
      { title: 'Who can join', bullets: ['Any licensed hotel or hotel apartment in Fujairah that sells online through at least one OTA and participates voluntarily.', 'Wide outreach has no pre-announced hotel quota. Individual hotel written permission still controls data access and every repair.', 'Optional capacity illustration: four to five intensive repair cases may run in parallel alongside shorter reviews for other hotels.'] },
      { title: 'Decision points for the Department', bullets: ['Launch (Days 1 to 5): shape the launch timetable and outreach priorities.', 'Working review (Days 6 to 35): review early findings and suggest priorities for remaining capacity.', 'Readout (Day 45): review the aggregate pack, weigh repeatable fixes and decide next steps.'] },
      { title: 'Evidence annex and boundaries', bullets: ['The combined programme has not been implemented in any destination. Fujairah would be the first.', 'Checked background sources include Expedia Group and Censuswide, HotelRunner, D-EDGE, HOTREC, Fáilte Ireland, Cornell, Fort Worth, the Dubai Tourism Dirham and IPMVP.', 'All worked numbers below are synthetic illustrations, not forecasts or proof of prior results. No claim is made of government approval, tax record access or an operational AI integration.'] },
    ],
  },
  {
    id: 'timeline', label: 'Timeline', group: 'The programme', eyebrow: '03 / Schedule',
    title: "One common 45-day calendar.\nSeparate paid continuation.",
    summary: "Day 1 is the Department's agreed operational start. Day 45 closes InnMetric's common free labour commitment. Wide outreach has no pre-announced quota. A late introduction does not reset the 45-day clock or start paid service automatically. Post-pilot continuation runs on a separate conditional timeline.",
    table: { title: 'Proposed 45-day common programme timing (adjustable by agreement)', headers: ['Proposed window', 'Work', 'Decision point and boundary'], rows: [
      ['Days 1 to 5', 'Agree introductions and permissions; begin wide outreach across Fujairah hotels.', 'Department shapes launch timetable and initial priorities.'],
      ['Days 6 to 35', 'Continue outreach, offer demos and introductory reports plus permissioned deeper work where capacity allows.', 'Working review: Department may suggest priorities. Hotels needing no repairs may still receive a short review.'],
      ['Days 36 to 45', 'Complete available reports and deliver the aggregate management readout and outstanding actions.', 'Day 45 closes the common free commitment. Department decides next steps at the readout.'],
    ] },
    note: 'All dates are proposed and may be adjusted by agreement with the Department. An early observation or Day 45 outreach report cannot become a final financial result. Post-pilot continuation, first eligible paid month, partial-month policy, independent approval timing and paid closeout remain conditional.',
  },
  {
    id: 'team', label: 'Responsibilities', group: 'The programme', eyebrow: 'People and decisions',
    title: 'Who approves the work and who carries it',
    summary: "The Department agrees Day 1, introduces willing hotels, guides priorities at the working review and readout plus holds any future fund account. Each hotel controls its own access and repair permissions. InnMetric funds and delivers the common 45-day work.",
    table: { title: 'Decision owners and pilot commitments', headers: ['Party', 'Responsibilities', 'Time expected (estimate)'], rows: [
      ['The Department', 'Agrees Day 1 start and launch timetable. Names a liaison and a finance contact. Facilitates hotel introductions and shares available monthly statistics under agreed terms. Suggests priorities at the working review and decides next steps at the Day 45 readout. Carries out or appoints independent review and holds the proposed fund account.', 'Estimated liaison hours (about 30 hours across the programme, adjustable by agreement) plus agreed review scope'],
      ['Participating hotels', 'Participate voluntarily. Give individual written permission for data access and each repair. Reconcile finance records for savings or RevOps claims. Choose separately after Day 45 whether to buy subscription, RevOps, both or neither.', 'Varies by depth of review (short review or permissioned deeper work)'],
      ['InnMetric', 'Funds and delivers the common 45-day free programme with its own team; no operational AI integration is required or claimed. Delivers introductory reports, approved repairs and the Day 45 readout. Allocates 10% of cleared ex-VAT subscriptions and 50% of cleared ex-VAT RevOps fees to the proposed fund ledger.', 'InnMetric-funded delivery team throughout the common 45-day window'],
    ] },
    cards: [
      { title: 'Pilot requests vs later institutional partnership', bullets: ['Pilot (AED 0 payment): finance contact, hotel introductions, feedback at working review and readout plus access to available statistics under agreed terms.', 'Later institutional partnership (future discussions only): legal entity or agency structure, accounting, tax or e-invoicing support, awareness, branding or commissioned projects.', 'Possible future mechanisms include introductions, in-kind support, agreed cost sharing or procurement of a defined service against an invoice, each subject to scope, budget, authority and a separate agreement.'] },
      { title: 'Contacts', bullets: ['Tunahan Aras, Co-founder and Hotel Distribution Lead: tunahan@innmetric.com.', 'Mert Çarıkçı, Co-founder and Product Operations Lead, based in Dubai: mert@innmetric.com.'] },
      { title: 'Working review and cover', bullets: ['Each party names a deputy and expected response times at kickoff so introductions and permissions stay on track.', 'Department feedback during the Days 6 to 35 working review guides where remaining free capacity focuses before Day 45.'] },
    ],
  },
  {
    id: 'commercial', label: 'Commercial Terms', group: 'Terms & evidence', eyebrow: '05 / Commercial terms',
    title: "45 days free. Separate service choice after Day 45.",
    summary: `The Department pays AED 0. The common 45-day free programme carries no service fee, performance fee or fund allocation. ${paidService}`,
    cards: [
      { label: 'Days 1 to 45', title: 'AED 0 common free programme', bullets: ['No service charge, performance fee or fund allocation for participation during the common 45-day window.', 'A late introduction shares the same Day 45 close and never triggers automatic paid service.', 'A hotel may withdraw in writing and revoke data access at any time.'] },
      { label: 'Option A · Base subscription', title: 'Monthly fee by hotel size (excludes RevOps)', bullets: [paidServiceTerms, 'A subscription-only hotel pays only its monthly fee even when room revenue rises; 10% of cleared ex-VAT subscription receipts goes to the proposed fund ledger.'] },
      { label: 'Option B · Optional RevOps', title: '10% of verified extra room revenue', bullets: ['Requires a separate written service choice and permission. Extra room revenue is verified additional net room revenue attributable to agreed work above a market-adjusted same-season baseline.', 'Commission savings carry 0% fee from InnMetric. Half (50%) of cleared ex-VAT RevOps performance fees goes to the proposed fund ledger (equal to 5% of eligible gain only when the full 10% fee has cleared).', 'No cap on the performance percentage; unverified, unsupported, free-period or unconsented gains earn AED 0. Negative results are recorded; negative-quarter or disputed-invoice policy is not invented here.'] },
      { label: 'Local supplier fund', title: '10% of subscriptions · 50% of RevOps fees', bullets: [supplierFund, proposedFundAccrual, pendingFundCustody, fundDecisionOwner] },
      { label: 'Custody, governance and future work', title: 'Department account and separate agreements', bullets: [supplierFundTerms, 'Before any transfer, eligibility rules, conflict checks, delivery acceptance, settlement and audit rights are agreed. The authorised body selects providers, accepts delivery and approves payment.', 'No automatic award, supplier commission or obligation to buy InnMetric services. Pricing for future institutional work is a separate commercial discussion.'] },
    ],
    note: 'Worked example (synthetic illustration, 100-room hotel choosing both services, ex-VAT, assuming applicable approvals and full collection): net room revenue AED 900,000 vs AED 850,000 prior year with market up 2% gives a baseline of AED 867,000 and eligible gain of AED 33,000. The 10% RevOps fee is AED 3,300 (50% ledger allocation = AED 1,650). With the AED 3,045 monthly subscription (10% ledger allocation = AED 304.50), the hotel pays AED 6,345 in total and the total ledger allocation contained within InnMetric’s fees is AED 1,954.50.',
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
      { title: 'Separation and aggregate reporting', bullets: ['Each hotel sees its own data. Cross-hotel reporting to the Department is aggregate unless a hotel specifically authorises named disclosure.', 'Named accounts, least privilege, MFA, encryption in transit and at rest and access logs.'] },
      { title: 'Hosting and incident response', bullets: ['Source records stay with each hotel. Programme data InnMetric does not need to keep is held by the Department on its own infrastructure or in a UAE cloud region it chooses. Any processor is listed in the signed data schedule.', 'InnMetric restricts access at once and notifies the hotel’s authorised contact within 24 hours of confirming a breach, informing the Department if programme data is affected.'] },
      { title: 'Revocation, deletion and boundaries', bullets: ['On revocation InnMetric disables credentials, stops collection and deletes working extracts within 30 days, confirming in writing. Working extracts are deleted within 90 days of closeout; redacted evidence packs are kept for 24 months for audit. UAE Federal Decree-Law No. 45 of 2021 applies.', 'Synthetic examples only. InnMetric does not claim government approval, access to tax records or an operational AI integration.'] },
    ],
  },
  {
    id: 'measurement', label: 'Measurement', group: 'Terms & evidence', eyebrow: '07 / Measurement',
    title: 'Savings and extra room revenue\nare measured separately.',
    summary: 'Extra room revenue and commission savings are defined and verified separately. InnMetric charges 0% on verified commission savings; the 10% performance fee applies only to verified extra room revenue for hotels that separately choose RevOps.',
    cards: [
      { label: 'Commission savings · 0% fee', title: 'Prior comparable period vs actual commission', bullets: [savingsDefinition, 'Matches hotel finance statements to OTA invoices, current eligible sales and actual commission while accounting for channel mix, promotions, cancellations, credits, volume and period alignment.', 'Worked example (synthetic): 15% prior comparable commission rate on AED 200,000 of comparable sales equals AED 30,000 expected vs AED 26,000 actual commission, leaving AED 4,000 to substantiate at 0% InnMetric fee. Missing permission or records show "not available".'] },
      { label: 'Extra room revenue · RevOps only', title: 'Market-adjusted, same season', bullets: [revenueFormula, 'Requires a separate written RevOps service choice and permission. Shows intervention, baseline, market adjustment, guardrails, monthly reconciliation, reviewer and evidence status.', 'A May result is never compared with April. Negative results are recorded and earn AED 0.'] },
      { title: 'Guardrails and windows', bullets: ['A RevOps claim stands only if completed room nights and net room revenue after selling costs did not fall against the market-adjusted baseline.', 'Three complete post-repair months and the proposed 95% finance reconciliation threshold belong to the proposed revenue-claim protocol. Early Day 45 observations cannot become final financial results.'] },
      { title: 'Public indicators and tax boundary', bullets: ['A retrospective tax comparison alone cannot establish causation. Government indicators can support an authorised check.', 'Increased economic activity may have public-revenue benefits even for subscription-only hotels. InnMetric does not compute a tax payment, promise a tax increase or add tax to either ledger.', 'Cross-hotel reporting is aggregate unless specifically authorised.'] },
    ],
    note: 'Hotel finance reconciles both savings and revenue records. Independent reproduction of a commission-savings claim is a proposed review with scope to be agreed.',
  },
  {
    id: 'verification', label: 'Verification', group: 'Terms & evidence', eyebrow: '08 / Verification',
    title: 'Hotel finance reconciles first.\nIndependent review follows.',
    summary: 'Every financial claim is reconciled by hotel finance against source records. Independent review is tracked explicitly before any amount is called verified or moves to the fund.',
    table: { title: 'Evidence status ladder', headers: ['Status', 'Required evidence', 'Use and boundary'], rows: [
      ['Not available', 'No permission, no usable baseline or no evidence to support the gain or savings.', 'Displays "not available". Retests and observations only; AED 0 claimable fee.'],
      ['Indicative', 'Window shorter than three complete months, no same-season baseline or reconciliation below 95%.', 'Directional observation only; not billed.'],
      ['Reconciled · review pending', 'Agreed windows, same-season baseline and 95% reconciliation met; hotel finance reconciled the gain to source records and independent review is pending.', 'Shows the outstanding independent review step. Invoice trigger remains conditional until confirmed by founders.'],
      ['Independently verified', 'Agreed windows, same-season baseline and 95% reconciliation met; reconciled by hotel finance and reproduced by the Department’s reviewer from the redacted source pack.', 'The only result called independently verified.'],
    ] },
    cards: [
      { title: 'Review chain for RevOps and savings', bullets: ['InnMetric assembles the intervention log, baseline, market adjustment and redacted evidence pack.', 'Hotel finance reconciles eligible revenue, OTA invoices and commissions to source records.', 'The Department’s reviewer reproduces RevOps claims from the redacted pack. Independent reproduction of a commission-savings claim is a proposed review with scope to be agreed.'] },
      { title: 'Reviewer and open items to confirm', bullets: [reviewerPolicy, 'A claim the reviewer cannot reproduce is withdrawn from billing, credited back to the hotel if already billed and removed from the fund ledger at the original stream’s share.', 'Items flagged for agreement: savings reviewer scope and permissions, performance invoice approval trigger and dispute handling.'] },
    ],
  },
  {
    id: 'kpis', label: 'KPIs', group: 'Terms & evidence', eyebrow: '09 / Pilot measures',
    title: 'Nine pilot measures.\nReach, delivery and results separated.',
    summary: 'Targets are proposed pilot targets, not promised results. The Department may adjust them before launch. Zero denominators display "not applicable". Non-continuers, negative results and missing data are reported alongside positive outcomes.',
    table: { title: 'Pilot measures (proposed denominators)', headers: ['KPI', 'Proposed formula', 'Source', 'Cadence / owner', 'Proposed target (subject to agreement)'], rows: [
      ['Booking issues', 'Distinct hotels with confirmed repeated fault ÷ eligible hotels tested', 'Dated audit', 'Day 45 readout / InnMetric', 'Audit consenting hotels during the common 45-day window; log every confirmed fault for approval.'],
      ['Fix rate', 'Retests passed ÷ approved findings', 'Change log and retest', 'Day 45 readout / InnMetric', 'Proposed: at least 80% pass within the common 45 days; failures are reopened or rolled back.'],
      ['Direct share', 'Direct completed nights ÷ all eligible completed nights', 'PMS and channel manager', 'Monthly (post-pilot) / InnMetric', 'Proposed: up at least 2 percentage points vs same-season baseline in at least half of continuing hotels.'],
      ['Outside-control sales share', 'Eligible net room revenue from outside-control channels ÷ all eligible net room revenue', 'PMS, channel manager and hotel finance', 'Monthly (post-pilot) / InnMetric', 'Proposed: lower than baseline in at least half of continuing hotels where found.'],
      ['Recovered bookings', 'Distinct eligible completed bookings recovered after a confirmed fault (excluding cancellations and duplicates)', 'Redacted booking records and retest log', 'Day 45 and monthly / InnMetric', 'At least one documented recovery per hotel with a confirmed fault; reported in count and AED.'],
      ['Selling-cost ratio', 'Eligible selling costs ÷ eligible net room revenue', 'OTA invoices and hotel finance', 'Monthly (post-pilot) / Hotel finance', 'Proposed denominator to agree before finalising any three-of-four target; 0% fee on commission savings.'],
      ['Revenue and guardrails', 'Verified extra room revenue, shown apart from nights, revenue and ADR', 'PMS, hotel finance and market statistics', 'Monthly (RevOps) / InnMetric', 'No billed claim with a failed guardrail; positive verified gain reported separately from tourism reach.'],
      ['Reconciliation', 'Reconciled eligible revenue ÷ eligible revenue', 'Hotel finance', 'Monthly / Hotel finance', 'Proposed 95% threshold for Evidenced claims; below 95% stays Indicative.'],
      ['Paid elections', 'Separate counts: subscriptions accepted ÷ eligible hotels offered; RevOps accepted ÷ eligible hotels offered', 'Signed written choices', 'Post-Day-45 / InnMetric', 'Subscription and RevOps elections reported separately; tourism outcomes stay separate from paid conversion.'],
    ] },
    cards: [
      { title: 'Day-45 operational picture', bullets: ['Reach: distinct hotels reached (unique count).', 'Services delivered: demos or introductory reports delivered per requesting hotel, deeper work consented, changes approved and retests passed.', 'Financial results (post-Day-45 only): separate subscription and RevOps acceptances, verified claims per submitted consented claim, non-continuers and negative results.'] },
      { title: 'Fund measures · once account is open', bullets: ['AED allocated on the ledger vs AED cleared and transferred to the Department account (kept strictly separate).', 'AED paid to eligible local suppliers backed by approved invoices and accepted delivery. No fund target applies during the free 45 days.'] },
      { title: 'Decision outcomes', bullets: ['Continue or expand only when evidence is sufficient and agreed with the Department.', 'Repeat a bounded check where evidence is incomplete. Stop if targets are missed or material harm persists.'] },
    ],
  },
  {
    id: 'benefits', label: 'Fujairah Benefits', group: 'The decision', eyebrow: 'Fujairah’s tourism sector',
    title: 'Which recurring problems can Fujairah address?',
    summary: "Repeatable booking repairs, net retained hotel value and cleared eligible supplier payments are distinct outcomes. Each is labelled as observed, illustrative or proposed so management can weigh real evidence.",
    table: { title: 'Benefit, evidence and Department decision', headers: ['Outcome type', 'Evidence and status label', 'Department decision'], rows: [
      ['Repeatable booking repairs', 'Observed during Days 1 to 45: dated fault audits, approved repairs and passed retests across consenting hotels.', 'Identify recurring distribution faults and decide sector-wide guidance or follow-up priorities.'],
      ['Net retained hotel value', 'Proposed / illustrative post-pilot: verified commission savings (0% InnMetric fee) and market-adjusted extra room revenue less any chosen fees.', 'Judge whether verified hotel gains justify broader voluntary participation at AED 0 public pilot cost.'],
      ['Cleared eligible local supplier work', 'Proposed post-pilot once fund account opens: ledger allocations from 10% of subscriptions and 50% of RevOps fees, cleared cash transfers and accepted supplier deliveries.', 'Authorised body selects local providers, accepts delivery and approves each payment under programme rules.'],
      ['Sector visibility and economic activity', 'Observed aggregate reports plus official statistics: increased economic activity may carry public-revenue benefits even for subscription-only hotels (no tax forecast or ledger entry).', 'Use aggregate findings for tourism planning without relying on retrospective tax comparisons for causation.'],
    ] },
    cards: [
      { title: 'Local supplier work path', bullets: ['One clear path: hotel need identified -> report to management -> Department decision.', 'AI-assisted analysis may surface candidate needs only when suitable permissions and data are in place (no operational AI integration is claimed today).', 'The Department may consider eligible supplier invoices, subsidies, grants or collective training under its authority and programme rules. Possible uses include communications, content, software and cybersecurity.', 'If InnMetric offers a value-added service, it discloses its interest. The authorised body selects the provider, accepts delivery and approves payment. No automatic award, supplier commission or obligation to buy InnMetric services.'] },
      { title: 'Pilot vs later institutional partnership', bullets: ['During the 45-day pilot, the Department contributes AED 0 and practical liaison support only.', 'Later institutional discussions (legal entity or agency structure, accounting, tax or e-invoicing support, awareness, branding or commissioned projects) are separate and optional, using examples such as introductions, in-kind support, agreed cost sharing or procured invoice services subject to scope, budget, authority and a separate agreement.'] },
    ],
    note: 'Fujairah had 34 hotels and more than 5,000 rooms in 2025 (Fujairah Statistics Centre, table 12-9). Each 1% of extra room revenue across those rooms is worth about AED 4.7 to 5.9 million a year. This is arithmetic, not a forecast.',
  },
  {
    id: 'questions', label: 'Questions & Answers', group: 'The decision', eyebrow: '11 / Direct answers',
    title: 'The questions.\nThe short answers.',
    summary: 'Plain-English answers on Department commitments, zero public pilot funding, revenue model, verification, fund governance, precedent, data protection and KPIs.',
  },
  {
    id: 'calculator', label: 'Scenario Calculator', group: 'The decision', eyebrow: '12 / Presentation tool',
    title: 'Change the assumptions.\nNot the proposed terms.',
    summary: "Fictional planning examples only. Proposed fund allocations are 10% of cleared ex-VAT subscription receipts and 50% of cleared ex-VAT RevOps performance fees; other inputs are planning assumptions.",
  },
];

export const questions: { title: string; answer: string; target: SectionId }[] = [
  {
    title: 'What financial and operational commitments are expected from the Department?',
    answer: "The Department pays AED 0 for the 45-day pilot. Practical liaison requests are naming a liaison and a finance contact, facilitating hotel introductions, giving feedback at the working review and Day 45 readout plus sharing available monthly Fujairah hotel statistics under agreed terms (estimated around 30 liaison hours plus agreed review scope). Any later institutional partnership items such as legal entity support, awareness or commissioned projects are separate future discussions.",
    target: 'team',
  },
  {
    title: 'Can the pilot launch without a financial commitment from the Department?',
    answer: 'Yes. InnMetric funds its own delivery throughout the common 45-day free programme from Day 1 to Day 45. There is no Department budget, subsidy or obligation to buy paid services. If the Department later prefers an external reviewer for paid claims, InnMetric pays the fee on an agreed written scope.',
    target: 'team',
  },
  {
    title: 'What is InnMetric’s revenue model?',
    answer: `${paidService} Extra room revenue means verified additional net room revenue attributable to agreed booking repairs above a market-adjusted same-season baseline; commission savings mean verified reductions in OTA selling costs reconciled to hotel finance and OTA invoices (0% fee from InnMetric). ${paidServiceTerms} Pricing for future institutional work is a separate commercial discussion.`,
    target: 'commercial',
  },
  {
    title: 'How will revenue gain and commission savings be measured, monitored and independently verified?',
    answer: `Extra room revenue and commission savings are measured separately. ${revenueFormula} ${savingsDefinition} Hotel finance reconciles the records; for RevOps, the Department or its appointed reviewer reproduces claims from the redacted pack before they are called independently verified, while independent reproduction of commission savings is a proposed review with scope to be agreed. ${reviewerPolicy}`,
    target: 'verification',
  },
  {
    title: 'What legal and financial framework would govern the fund?',
    answer: `${supplierFund} ${supplierFundTerms} ${proposedFundAccrual} ${pendingFundCustody} ${fundDecisionOwner}`,
    target: 'commercial',
  },
  {
    title: 'Has this model succeeded in another tourism destination?',
    answer: 'No. The combined model has not been implemented in any destination, so Fujairah would be the first pilot if approved. The evidence annex lists checked external sources for individual building blocks and clearly marks all worked proposal figures as synthetic illustrations.',
    target: 'implementation',
  },
  {
    title: 'How will hotel and customer data be protected?',
    answer: 'No live access starts until each hotel signs its data schedule and purpose-specific permission. No guest identifiers, payment details or free text are collected. Hotel data stays in the UAE under least privilege, MFA, encryption, access logs and aggregate cross-hotel reporting unless specifically authorised, with written deletion within 30 days of revocation under UAE Federal Decree-Law No. 45 of 2021.',
    target: 'data',
  },
  {
    title: 'What outcomes and KPIs should the Department expect?',
    answer: 'Operational results are separated into reach (distinct hotels reached), services delivered (demos or short reports, consented deeper work, approved repairs and passed retests by Day 45) and post-pilot financial results (separate subscription and RevOps elections, verified claims, non-continuers and negative results). Nine proposed pilot measures track these outcomes, with zero denominators shown as "not applicable" and fund transfers tracked separately once the account opens.',
    target: 'kpis',
  },
];

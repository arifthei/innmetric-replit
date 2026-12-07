import { useState } from 'react';
import { lateJoinerWindow, postPilotMilestones, programmeDays, programmePhases } from './wave-plan';
import './exhibits.css';

export function WaveCalendar() {
  const [joinDay, setJoinDay] = useState(1);
  const windowInfo = lateJoinerWindow(joinDay);

  return <>
    <figure className="delivery-exhibit">
      <figcaption><span className="eyebrow">Proposed common 45-day calendar</span><h2>One shared programme window from Day 1 to Day 45</h2></figcaption>
      <p>Day 1 is the Department’s agreed operational start. Day {programmeDays} closes InnMetric’s common free labour commitment across Fujairah hotels. Wide outreach has no pre-announced hotel quota, while each hotel’s own written permission controls data access and repairs. The Department may adjust priorities and timing by agreement.</p>
      <div className="proposal-table-wrap" tabIndex={0} role="region" aria-label="Common 45-day programme phases">
        <table><caption>Proposed 45-day timing (adjustable by agreement)</caption>
          <thead><tr><th scope="col">Proposed days</th><th scope="col">Focus</th><th scope="col">What happens</th><th scope="col">Decision point</th></tr></thead>
          <tbody>{programmePhases.map((phase) => <tr key={phase.id}><th scope="row">{phase.days}</th><td>{phase.title}</td><td>{phase.summary}</td><td>{phase.decisionPoint}</td></tr>)}</tbody>
        </table>
      </div>
      <div className="plan-controls">
        <div className="range-field">
          <label htmlFor="timeline-join-day">Test a late hotel introduction (programme day)<output htmlFor="timeline-join-day" aria-hidden="true">Day {windowInfo.joinDay}</output></label>
          <small id="timeline-join-day-note" className="range-owner">A late introduction never resets the 45-day clock and never starts paid service automatically.</small>
          <input id="timeline-join-day" type="range" min={1} max={programmeDays} step={1} value={joinDay} aria-valuetext={`Day ${windowInfo.joinDay}`} aria-describedby="timeline-join-day-note" onChange={(event) => setJoinDay(event.currentTarget.valueAsNumber)} />
          <div className="range-ends" aria-hidden="true"><span>Day 1</span><span>Day {programmeDays}</span></div>
        </div>
      </div>
      <dl className="evidence-values" aria-live="polite" aria-atomic="true" data-testid="late-joiner-summary">
        <div><dt>Hotel joins</dt><dd>Day {windowInfo.joinDay}</dd></div>
        <div><dt>Common free window ends</dt><dd>Day {windowInfo.programmeEndDay}</dd></div>
        <div><dt>Remaining free days</dt><dd>{windowInfo.remainingFreeDays} {windowInfo.remainingFreeDays === 1 ? 'day' : 'days'}</dd></div>
        <div><dt>Automatic paid start</dt><dd>None</dd></div>
      </dl>
      <p className="plan-result" aria-live="polite"><strong>Phase:</strong> {windowInfo.phase}. <strong>Scope within remaining free days:</strong> {windowInfo.expectedScope} Any paid service after Day {programmeDays} requires the hotel’s separate written choice.</p>
      <p>Optional planning illustration (not a quota or cap): four to five intensive repair cases may run in parallel alongside introductory reviews for other participating hotels. A hotel showing no need for repairs may still receive a short review.</p>
    </figure>

    <figure className="delivery-exhibit">
      <figcaption><span className="eyebrow">Separate post-pilot timeline</span><h2>Conditional paid continuation after Day 45</h2></figcaption>
      <p>Paid continuation sits on a separate timeline from the common 45-day free programme. An early observation or Day 45 outreach report cannot become a final financial result. First eligible paid month, partial-month policy, independent approval timing and paid closeout remain conditional until agreed.</p>
      <div className="proposal-table-wrap" tabIndex={0} role="region" aria-label="Post-pilot continuation milestones">
        <table><caption>Separate post-pilot continuation (conditional)</caption>
          <thead><tr><th scope="col">Milestone</th><th scope="col">Timing</th><th scope="col">Status</th><th scope="col">Condition</th></tr></thead>
          <tbody>{postPilotMilestones.map((item) => <tr key={item.step}><th scope="row">{item.step}</th><td>{item.timing}</td><td>{item.status}</td><td>{item.detail}</td></tr>)}</tbody>
        </table>
      </div>
    </figure>
  </>;
}

export function EvidencePack() {
  return <figure className="delivery-exhibit">
    <figcaption><span className="eyebrow">Synthetic capacity illustration · not a quota</span><h2>What management receives at the Day 45 readout</h2></figcaption>
    <p>Optional planning illustration with five consenting hotels (not a participation cap): four supplied usable baselines, three had a mobile booking link that dropped guest dates, two approved repairs that passed repeat checks and one is awaiting its vendor.</p>
    <dl className="evidence-values">
      <div><dt>Retests passed</dt><dd>2 of 3 faults</dd></div>
      <div><dt>Illustrative extra room revenue</dt><dd>AED 33,000</dd></div>
      <div><dt>Illustrative fund allocation (both services)</dt><dd>AED 1,954.50</dd></div>
      <div><dt>Evidence status</dt><dd>Reconciled · review pending</dd></div>
    </dl>
    <p><strong>Post-pilot RevOps + subscription illustration (100-room hotel, ex-VAT, assuming applicable approvals and full collection):</strong> net room revenue of AED 900,000 against AED 850,000 in the same month last year with the Fujairah market up 2% gives a baseline of AED 867,000 and eligible extra room revenue of AED 33,000. The 10% RevOps performance fee is AED 3,300 (50% fund ledger allocation = AED 1,650). With the AED 3,045 monthly base subscription (10% fund ledger allocation = AED 304.50), the hotel pays AED 6,345 in total and AED 1,954.50 is allocated on the fund ledger from InnMetric’s fees. Hotel finance reconciled the gain; independent review is pending (AED 0 independently verified so far).</p>
    <p><strong>Commission savings illustration (0% InnMetric fee):</strong> with purpose-specific consent, 15% prior comparable commission on AED 200,000 of comparable sales equals AED 30,000 expected vs AED 26,000 actual commission, leaving AED 4,000 to substantiate with hotel finance and OTA invoices at 0% fee. Missing permission or records display “not available”.</p>
    <p><strong>Decision invitation at readout:</strong> decide which recurring fixes to share across Fujairah hotels, set follow-up priorities for open vendor items and confirm next steps after Day 45.</p>
    <p>The readout pack separates reach, services delivered and any later financial results, includes negative and missing-data cases and keeps cross-hotel figures aggregate unless specifically authorised.</p>
  </figure>;
}

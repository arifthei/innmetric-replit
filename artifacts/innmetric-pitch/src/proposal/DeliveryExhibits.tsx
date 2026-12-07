import { useState } from 'react';
import { approvedExampleText } from './calculator';
import { deepWorkCapacity, lateJoinerWindow, postPilotMilestones, programmeDays, programmePhases } from './wave-plan';
import './exhibits.css';

export function WaveCalendar() {
  const [joinDay, setJoinDay] = useState(1);
  const windowInfo = lateJoinerWindow(joinDay);

  return <>
    <figure className="delivery-exhibit">
      <figcaption><span className="eyebrow">Proposed common 45-day calendar</span><h2>One shared programme window from Day 1 to Day 45</h2></figcaption>
      <p>The Department gives the go-ahead on Day 0. Introductions, short reviews and deeper work overlap in the same free programme.</p>
      <div className="programme-chart" aria-hidden="true">
        {programmePhases.map(({ id, startDay, endDay, title }) => <div className="programme-chart-row" key={id}>
          <span>{title}</span>
          <div className="programme-chart-track"><i style={{ gridColumn: `${startDay + 1} / ${endDay + 2}` }} /></div>
        </div>)}
        <div className="programme-chart-row"><span /><div className="programme-chart-axis"><span>Day 0</span><span>Day 45</span></div></div>
      </div>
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
      <p className="plan-result" aria-live="polite"><strong>Active work:</strong> {windowInfo.phase}. <strong>Scope within remaining free days:</strong> {windowInfo.expectedScope} Any paid service after Day {programmeDays} requires the hotel’s separate written choice.</p>
      <p>Up to {deepWorkCapacity} hotels can receive deeper work at the same time. Further requests join a queue as capacity frees up or continue after Day 45 by agreement. There is no participation or short-review quota.</p>
    </figure>

    <figure className="delivery-exhibit">
      <figcaption><span className="eyebrow">Separate post-pilot timeline</span><h2>Conditional paid continuation after Day 45</h2></figcaption>
      <p>Only hotels that accept a paid service in writing continue. An early observation or a Day 45 outreach report is not a final financial result.</p>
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
    <figcaption><span className="eyebrow">Synthetic illustration</span><h2>What management receives at the Day 45 readout</h2></figcaption>
    <p>Example: five hotels received short reviews. Four supplied usable baselines for deeper work, three had a mobile booking link that dropped guest dates, two approved repairs that passed retests and one is awaiting its vendor.</p>
    <dl className="evidence-values">
      <div><dt>Retests passed</dt><dd>2 of 3 faults</dd></div>
    </dl>
    <p><strong>Commission savings illustration (0% InnMetric fee):</strong> with purpose-specific consent, 15% prior comparable commission on AED 200,000 of comparable sales equals AED 30,000 expected vs AED 26,000 actual commission, leaving AED 4,000 to substantiate with hotel finance and OTA invoices at 0% fee. Missing permission or records display “not available”.</p>
    <p><strong>Decision invitation at readout:</strong> decide which recurring fixes to share across Fujairah hotels, set follow-up priorities for open vendor items and confirm next steps after Day 45.</p>
    <p>The readout separately counts reach and work delivered. Include declined and unavailable cases with reasons, missing data and negative findings. Cross-hotel figures stay aggregate unless the hotel authorises disclosure in writing.</p>
    <h2>What a later paid outcome report can show</h2>
    <p>Fictional paid-quarter example: in one month, AED 900,000 in net room revenue against AED 850,000 in the previous complete month (same season and event status), with the market up 2%, gives an adjusted baseline of AED 867,000. Suppose the other two eligible months net to zero: the cumulative gain is AED 33,000. If required review is pending, this remains an Evidenced result and the fee waits.</p>
    <p>{approvedExampleText}</p>
  </figure>;
}

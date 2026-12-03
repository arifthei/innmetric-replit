import { useState } from 'react';
import './exhibits.css';
import { pilotHotels, postRepairDays, proposedWaveSize, wavePlan } from './wave-plan';

export function WaveCalendar() {
  const [spacing, setSpacing] = useState(4);
  const [repairDay, setRepairDay] = useState(20);
  const [hotelsPerWave, setHotelsPerWave] = useState(proposedWaveSize);
  const waves = wavePlan(spacing, repairDay, hotelsPerWave);
  const last = waves[waves.length - 1];
  return <figure className="delivery-exhibit">
    <figcaption><span className="eyebrow">Planning scenario</span><h2>When would management receive the evidence?</h2></figcaption>
    <p>Programme Day 1 is the first signature. Hotels in each wave sign together; the last wave may be smaller.</p>
    <p>Example, not a commitment: dates change with the inputs below.</p>
    <div className="plan-controls">
      <div className="plan-wave-size">
        <label htmlFor="hotels-per-wave">Hotels per wave <output htmlFor="hotels-per-wave">{hotelsPerWave}</output></label>
        <input id="hotels-per-wave" type="range" min="1" max={pilotHotels} value={hotelsPerWave} aria-describedby="wave-size-proposal" onChange={event => setHotelsPerWave(Number(event.target.value))} />
        <small id="wave-size-proposal">Proposed by InnMetric, to confirm</small>
      </div>
      <label>Time between wave starts<select value={spacing} onChange={event => setSpacing(Number(event.target.value))}>
        {[4, 5, 6].map(weeks => <option key={weeks} value={weeks}>{weeks} weeks</option>)}
      </select></label>
      <label>Last qualifying repair<select value={repairDay} onChange={event => setRepairDay(Number(event.target.value))}>
        {[11, 17, 20].map(day => <option key={day} value={day}>Hotel Day {day}</option>)}
      </select></label>
    </div>
    <div className="proposal-table-wrap" tabIndex={0} role="region" aria-label="Hotel wave calendar">
      <table><caption>Programme days for {pilotHotels} hotels</caption>
        <thead><tr><th scope="col">Wave</th><th scope="col">First day</th><th scope="col">Service ends</th><th scope="col">Observation complete*</th><th scope="col">Records due*</th></tr></thead>
        <tbody>{waves.map(wave => <tr key={wave.number}><th scope="row">Wave {wave.number}</th><td>{wave.start}</td><td>{wave.serviceClose}</td><td>{wave.observationEnd}</td><td>{wave.recordsDue}</td></tr>)}</tbody>
      </table>
    </div>
    <p className="plan-result" aria-live="polite">Last service ends on <strong>Day {last.serviceClose}</strong>. Final records targeted for <strong>Day {last.recordsDue}</strong>. Allow five working days from a complete pack for independent review, then convene the Department.</p>
    <p>*Observation needs {postRepairDays} full comparable days after the latest qualifying repair. The example allows seven calendar days for records after service and observation have both closed. Hotels and reviewer must confirm their actual invoice cycles and availability.</p>
  </figure>;
}

export function EvidencePack() {
  return <figure className="delivery-exhibit">
    <figcaption><span className="eyebrow">Fictional wave of five hotels</span><h2>What the liaison could take to management</h2></figcaption>
    <p>Five hotels signed and four supplied usable baselines. Three had a mobile link that lost the visitor’s dates. Two hotels approved repairs that passed a repeat booking check. The third is waiting for its vendor.</p>
    <dl className="evidence-values">
      <div><dt>Retests passed</dt><dd>2 of 3 faults</dd></div>
      <div><dt>Claim-eligible savings</dt><dd>AED 1,000</dd></div>
      <div><dt>Independently verified</dt><dd>AED 0</dd></div>
    </dl>
    <p>One hotel’s reconciled worksheet applies the baseline selling cost per completed room night to the post-repair nights. The resulting AED 5,000 less AED 3,600 in selling costs and AED 400 in extra costs gives AED 1,000. The reviewer has yet to confirm it.</p>
    <p><strong>Decision for this wave.</strong> Ask the next intake to test the same link. Defer the financial expansion decision. The delivery lead follows up with the vendor at the next weekly review.</p>
    <p>The closeout pack includes dated before-and-after checks, versioned approval, rollback instructions, redacted finance references, exclusions, signed figures for every comparable hotel including losses, and a register of open cases. Meeting-only contacts are reported separately.</p>
  </figure>;
}

export function VisitorCase() {
  return <figure className="delivery-exhibit">
    <figcaption><span className="eyebrow">Illustrative visitor case · proposed service</span><h2>Visitors praise the excursion but cannot find the pickup point</h2></figcaption>
    <ol className="visitor-steps">
      <li><strong>Identify the pattern.</strong> An authorised review feed and permitted collection of public posts surface praise for the guide alongside repeated confusion about the pickup location. A bilingual analyst removes duplicates, checks the wording and records the limits of source coverage.</li>
      <li><strong>Give the operator a right to respond.</strong> Tourism operations assigns an owner and due date. The excursion operator confirms the location and updates its map pin and booking confirmation. The owner checks dated evidence before closing the action.</li>
      <li><strong>Look again four weeks later.</strong> Report repeat pickup mentions per 100 relevant observations, sample size and source mix. If coverage is thin, record the operational correction and keep the visitor outcome open.</li>
    </ol>
    <p>The Department can use evidence of strengths in a separately approved promotion brief. A visitor can contribute to the picture without initiating a formal complaint.</p>
  </figure>;
}

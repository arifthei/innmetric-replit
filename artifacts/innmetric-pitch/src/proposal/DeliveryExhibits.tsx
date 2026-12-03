import type { ReactNode } from 'react';
import { pilotHotels, postRepairDays, type pilotSchedule } from './wave-plan';
import './exhibits.css';

export function WaveCalendar({ schedule, children }: { schedule: ReturnType<typeof pilotSchedule>; children: ReactNode }) {
  return <figure className="delivery-exhibit">
    <figcaption><span className="eyebrow">Planning scenario</span><h2>When would management receive the evidence?</h2></figcaption>
    <p>Programme Day 1 is the first signature. Hotels in each wave sign together; the last wave may be smaller.</p>
    <p>Example, not a commitment: dates change with the inputs below.</p>
    <div className="plan-controls">{children}</div>
    <div className="proposal-table-wrap" tabIndex={0} role="region" aria-label="Hotel wave calendar">
      <table><caption>Programme days for {pilotHotels} hotels</caption>
        <thead><tr><th scope="col">Wave</th><th scope="col">First day</th><th scope="col">Service ends</th><th scope="col">Observation complete*</th><th scope="col">Records due*</th></tr></thead>
        <tbody>{schedule.rows.map(wave => <tr key={wave.number}><th scope="row">Wave {wave.number}</th><td>{wave.start}</td><td>{wave.serviceClose}</td><td>{wave.observationEnd}</td><td>{wave.recordsDue}</td></tr>)}</tbody>
      </table>
    </div>
    <p className="plan-result" aria-live="polite">Last service ends on <strong>Day {schedule.serviceClose}</strong>. Final records targeted for <strong>Day {schedule.recordsDue}</strong>. Allow five working days from a complete pack for independent review, then convene the Department.</p>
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

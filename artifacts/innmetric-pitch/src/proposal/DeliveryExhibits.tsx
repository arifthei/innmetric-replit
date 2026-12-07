import type { ReactNode } from 'react';
import { approvedExampleText, evidenceOptions, formatAed, calculateScenario, exampleScenario } from './calculator';
import { pilotHotels, postRepairDays, type pilotSchedule } from './wave-plan';
import './exhibits.css';

export function WaveCalendar({ schedule, children }: { schedule: ReturnType<typeof pilotSchedule>; children: ReactNode }) {
  return <figure className="delivery-exhibit">
    <figcaption><span className="eyebrow">Planning scenario</span><h2>When would management receive the evidence?</h2></figcaption>
    <p>Programme Day 1 is the first signature. The first wave takes 4 to 5 hotels and an optional midpoint wave adds up to 5 more inside a 9 to 10 month programme.</p>
    <p>Example dates only. Each hotel’s free 45 days start at its own signature; actual dates are set at mobilisation with the Department.</p>
    <div className="plan-controls">{children}</div>
    <div className="proposal-table-wrap" tabIndex={0} role="region" aria-label="Hotel wave calendar">
      <table><caption>Programme days for up to {pilotHotels} hotels (5 + 5 midpoint waves)</caption>
        <thead><tr><th scope="col">Wave</th><th scope="col">First day</th><th scope="col">Service ends</th><th scope="col">Observation complete*</th><th scope="col">Records due*</th></tr></thead>
        <tbody>{schedule.rows.map(wave => <tr key={wave.number}><th scope="row">Wave {wave.number}</th><td>{wave.start}</td><td>{wave.serviceClose}</td><td>{wave.observationEnd}</td><td>{wave.recordsDue}</td></tr>)}</tbody>
      </table>
    </div>
    <p className="plan-result" aria-live="polite">Last service ends on <strong>Day {schedule.serviceClose}</strong>. Final records targeted for <strong>Day {schedule.recordsDue}</strong>. The Department’s reviewer checks the pack before any amount moves to the fund.</p>
    <p>*The first observation window is {postRepairDays} full days after the latest qualifying repair and gives an early, Indicative result. A billable revenue-gain claim needs at least three complete post-repair months. The example allows seven calendar days for records after service and observation have both closed. Hotels and reviewer must confirm their actual invoice cycles and availability.</p>
  </figure>;
}

export function EvidencePack() {
  const example = calculateScenario({ ...exampleScenario, evidence: 'pending', subscriptionClearedMinor: 0 });
  return <figure className="delivery-exhibit">
    <figcaption><span className="eyebrow">Fictional wave of five hotels</span><h2>What the liaison could take to management</h2></figcaption>
    <p>Five hotels signed and four supplied usable baselines. Three had a mobile link that lost the visitor’s dates. Two hotels approved repairs that passed a repeat booking check. The third is waiting for its vendor.</p>
    <dl className="evidence-values">
      <div><dt>Retests passed</dt><dd>2 of 3 faults</dd></div>
      <div><dt>Illustrative attributable revenue gain</dt><dd>{formatAed(example.gainMinor ?? 0)}</dd></div>
      <div><dt>RevOps fee in this evidence state</dt><dd>{formatAed(example.revOpsFeeMinor)}</dd></div>
    </dl>
    <p>Fictional worksheet for one paid month: net room revenue of AED 900,000 against AED 850,000 in the same month last year, with the Fujairah market up 2%, gives a baseline of AED 867,000. {evidenceOptions.pending}. The outstanding step is for the independent reviewer to reproduce the gain.</p>
    <p>{approvedExampleText}</p>
    <p><strong>Decision for this wave.</strong> Ask the next intake to test the same link. Defer the financial expansion decision. The delivery lead follows up with the vendor at the next weekly review.</p>
    <p>The closeout pack includes dated before-and-after checks, versioned approval, rollback instructions, redacted finance references and exclusions. Include signed figures for every comparable hotel, including losses. List open cases and meeting-only contacts separately.</p>
  </figure>;
}

import type { ReactNode } from 'react';
import { pilotHotels, postRepairDays, type pilotSchedule } from './wave-plan';
import './exhibits.css';

export function WaveCalendar({ schedule, children }: { schedule: ReturnType<typeof pilotSchedule>; children: ReactNode }) {
  return <figure className="delivery-exhibit">
    <figcaption><span className="eyebrow">Planning scenario</span><h2>When would management receive the evidence?</h2></figcaption>
    <p>Programme Day 1 is the first signature. Hotels in each wave sign together; the last wave may be smaller.</p>
    <p>Example dates only, not agreed service or billing dates. Actual dates: TBD (delivery lead, hotel finance and Department sponsor).</p>
    <div className="plan-controls">{children}</div>
    <div className="proposal-table-wrap" tabIndex={0} role="region" aria-label="Hotel wave calendar">
      <table><caption>Programme days for {pilotHotels} hotels</caption>
        <thead><tr><th scope="col">Wave</th><th scope="col">First day</th><th scope="col">Service ends</th><th scope="col">Observation complete*</th><th scope="col">Records due*</th></tr></thead>
        <tbody>{schedule.rows.map(wave => <tr key={wave.number}><th scope="row">Wave {wave.number}</th><td>{wave.start}</td><td>{wave.serviceClose}</td><td>{wave.observationEnd}</td><td>{wave.recordsDue}</td></tr>)}</tbody>
      </table>
    </div>
    <p className="plan-result" aria-live="polite">Last service ends on <strong>Day {schedule.serviceClose}</strong>. Final records targeted for <strong>Day {schedule.recordsDue}</strong>. Schedule any independent review once the pack is complete, then convene the Department. Review timing: TBD — confirmed by the programme lead and reviewer.</p>
    <p>*Observation needs {postRepairDays} full comparable days after the latest qualifying repair. The example allows seven calendar days for records after service and observation have both closed. Hotels and reviewer must confirm their actual invoice cycles and availability.</p>
  </figure>;
}

export function EvidencePack() {
  return <figure className="delivery-exhibit">
    <figcaption><span className="eyebrow">Fictional wave of five hotels</span><h2>What the liaison could take to management</h2></figcaption>
    <p>Five hotels signed and four supplied usable baselines. Three had a mobile link that lost the visitor’s dates. Two hotels approved repairs that passed a repeat booking check. The third is waiting for its vendor.</p>
    <dl className="evidence-values">
      <div><dt>Retests passed</dt><dd>2 of 3 faults</dd></div>
      <div><dt>Illustrative selling-cost savings</dt><dd>AED 480</dd></div>
      <div><dt>Illustrative attributable revenue gain</dt><dd>AED 600</dd></div>
      <div><dt>Independently verified</dt><dd>AED 0</dd></div>
    </dl>
    <p>Fictional worksheet: apply a baseline commission of 12% to AED 18,000 in comparable completed-stay room revenue, giving expected cost of AED 2,160. Deduct AED 1,500 of actual commission and AED 180 of incremental repair cost, giving AED 480 in savings. If the same commission rate applied after a fall in ADR, the calculation would not credit lower ADR as savings. Separately, matched prior-year room revenue of AED 16,000 adjusted up by 5% for market movement gives AED 16,800. Actual eligible net room revenue of AED 18,000 less that counterfactual and AED 600 in attributable revenue-side costs gives AED 600 in gain. The two cost sets are distinct. No result has been independently reproduced.</p>
    <p>In a separately signed later agreement, the invoice would show a cost savings fee and an attributable revenue gain fee. Neither line is due on this example. Rates and combined AED cap: TBD (InnMetric commercial lead).</p>
    <p><strong>Decision for this wave.</strong> Ask the next intake to test the same link. Defer the financial expansion decision. The delivery lead follows up with the vendor at the next weekly review.</p>
    <p>The closeout pack includes dated before-and-after checks, versioned approval, rollback instructions, redacted finance references, exclusions, signed figures for every comparable hotel including losses, and a register of open cases. Meeting-only contacts are reported separately.</p>
  </figure>;
}

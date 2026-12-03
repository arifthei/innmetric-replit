import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { pilotDefaults, pilotHotelTarget, pilotSchedule } from './wave-plan';

const controls: {
  key: keyof typeof pilotDefaults; label: string; owner: string; min: number; max: number; step: number; unit: string;
}[] = [
  { key: 'reconciliation', label: 'Revenue reconciliation threshold', owner: 'InnMetric (operations)', min: 0, max: 100, step: 1, unit: '%' },
  { key: 'founderHours', label: 'Founder hours per wave', owner: 'InnMetric (founder)', min: 0, max: 100, step: 1, unit: ' h' },
  { key: 'liaisonHours', label: 'Scheduled Department liaison hours', owner: 'the Department', min: 0, max: 25, step: 0.5, unit: ' h' },
  { key: 'hotelsPerWave', label: 'Hotels per wave', owner: 'InnMetric, with the Department', min: 1, max: pilotHotelTarget, step: 1, unit: '' },
  { key: 'spacingWeeks', label: 'Weeks between wave starts', owner: 'InnMetric (operations)', min: 4, max: 6, step: 1, unit: '' },
  { key: 'repairDay', label: 'Last qualifying repair (hotel day)', owner: 'InnMetric (operations)', min: 11, max: 20, step: 1, unit: '' },
];

const exampleSchedule = pilotSchedule(pilotDefaults);

export function PilotScenario() {
  const [input, setInput] = useState(pilotDefaults);
  const schedule = pilotSchedule(input);

  return (
    <div className="calculator-layout">
      <div className="calculator-inputs">
        <div className="card-heading"><h2>Pilot planning inputs</h2><button className="text-button" onClick={() => setInput(pilotDefaults)}><RotateCcw size={14} /> Reset pilot inputs</button></div>
        {controls.map(({ key, label, owner, min, max, step, unit }) => {
          const id = `pilot-${key}`;
          const value = `${input[key]}${unit}`;
          return <div className="range-field" key={key}>
            <label htmlFor={id}>{label}<output htmlFor={id} aria-hidden="true">{value}</output></label>
            <small id={`${id}-owner`} className="range-owner">Owner: {owner} · Proposed by InnMetric, to confirm</small>
            <input id={id} type="range" min={min} max={max} step={step} value={input[key]} aria-valuetext={value} aria-describedby={`${id}-owner`} onChange={(event) => {
              const value = event.currentTarget.valueAsNumber;
              setInput((previous) => ({ ...previous, [key]: value }));
            }} />
            <div className="range-ends" aria-hidden="true"><span>{min}{unit}</span><span>{max}{unit}</span></div>
          </div>;
        })}
      </div>
      <div className="scenario-result">
        <span className="eyebrow">Pilot · programme schedule</span>
        <p className="result-description">Day 1 is the first signature. Dates use wave size, spacing and repair day for {pilotHotelTarget} hotels.</p>
        <dl className="result-breakdown" aria-live="polite" aria-atomic="true">
          <div><dt>Waves</dt><dd>{schedule.waves}</dd></div>
          <div><dt>Last service day</dt><dd>Day {schedule.serviceClose}</dd></div>
          <div><dt>Final records due</dt><dd>Day {schedule.recordsDue}</dd></div>
        </dl>
        <p className="result-description">Example at defaults: service ends Day {exampleSchedule.serviceClose}; final records are due Day {exampleSchedule.recordsDue}.</p>
      </div>
    </div>
  );
}

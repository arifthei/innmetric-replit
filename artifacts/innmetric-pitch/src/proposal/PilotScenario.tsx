import type { ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';
import { pilotDefaults, pilotHotels, pilotSchedule } from './wave-plan';

type PilotInput = typeof pilotDefaults;

const controls: {
  key: keyof PilotInput; label: string; owner: string; min: number; max: number; step: number; unit: string; dateInput?: boolean;
}[] = [
  { key: 'reconciliation', label: 'Revenue reconciliation threshold', owner: 'InnMetric (operations)', min: 0, max: 100, step: 1, unit: '%' },
  { key: 'founderHours', label: 'Founder hours per wave', owner: 'InnMetric (founder)', min: 0, max: 100, step: 1, unit: ' h' },
  { key: 'liaisonHours', label: 'Scheduled Department liaison hours', owner: 'the Department', min: 0, max: 25, step: 0.5, unit: ' h' },
  { key: 'hotelsPerWave', label: 'Hotels per wave', owner: 'InnMetric, with the Department', min: 1, max: pilotHotels, step: 1, unit: '', dateInput: true },
  { key: 'spacingWeeks', label: 'Weeks between wave starts', owner: 'InnMetric (operations)', min: 4, max: 6, step: 1, unit: '', dateInput: true },
  { key: 'repairDay', label: 'Last qualifying repair (hotel day)', owner: 'InnMetric (operations)', min: 11, max: 20, step: 1, unit: '', dateInput: true },
];

const exampleSchedule = pilotSchedule(pilotDefaults);

export function PilotControls({ input, onChange, scope }: { input: PilotInput; onChange: (key: keyof PilotInput, value: number) => void; scope: 'timeline' | 'calculator' }) {
  return controls.filter(({ dateInput }) => scope === 'calculator' || dateInput).map(({ key, label, owner, min, max, step, unit }) => {
    const id = `${scope}-pilot-${key}`;
    const value = `${input[key]}${unit}`;
    return <div className="range-field" key={key}>
      <label htmlFor={id}>{label}<output htmlFor={id} aria-hidden="true">{value}</output></label>
      <small id={`${id}-owner`} className="range-owner">Fictional input. Actual value: TBD — confirmed by {owner}.</small>
      <input id={id} type="range" min={min} max={max} step={step} value={input[key]} aria-valuetext={value} aria-describedby={`${id}-owner`} onChange={(event) => onChange(key, event.currentTarget.valueAsNumber)} />
      <div className="range-ends" aria-hidden="true"><span>{min}{unit}</span><span>{max}{unit}</span></div>
    </div>;
  });
}

export function PilotScenario({ schedule, onReset, children }: { schedule: ReturnType<typeof pilotSchedule>; onReset: () => void; children: ReactNode }) {
  return (
    <div className="calculator-layout">
      <div className="calculator-inputs">
        <div className="card-heading"><h2>Pilot planning inputs</h2><button className="text-button" onClick={onReset}><RotateCcw size={14} /> Reset pilot inputs</button></div>
        {children}
      </div>
      <div className="scenario-result">
        <span className="eyebrow">Pilot · programme schedule</span>
        <p className="result-description">In this fictional schedule, Day 1 is the first signature. Wave size, spacing and repair day set the example dates for {pilotHotels} hotels. Actual scope and dates: TBD — confirmed by the programme lead and the Department sponsor.</p>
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

import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  acceptedServices, approvedExampleText, calculateScenario, evidenceOptions, exampleScenario,
  formatAed, revOpsFeePercent, revOpsFundPercent, serviceOptions, subscriptionPriceText, subscriptionFundPercent,
  workedCases, type Scenario,
} from './calculator';
import { pilotDefaults, pilotHotels } from './wave-plan';

type PilotInput = Pick<typeof pilotDefaults, 'hotelsPerWave' | 'spacingWeeks' | 'repairDay'>;

const controls: {
  key: keyof PilotInput; label: string; owner: string; min: number; max: number; step: number; unit: string;
}[] = [
  { key: 'hotelsPerWave', label: 'Hotels per wave', owner: 'InnMetric, with the Department', min: 1, max: pilotHotels, step: 1, unit: '' },
  { key: 'spacingWeeks', label: 'Weeks between wave starts', owner: 'InnMetric (operations)', min: 14, max: 20, step: 1, unit: '' },
  { key: 'repairDay', label: 'Last qualifying repair (hotel day)', owner: 'InnMetric (operations)', min: 11, max: 20, step: 1, unit: '' },
];

export function PilotControls({ input, onChange }: { input: PilotInput; onChange: (key: keyof PilotInput, value: number) => void }) {
  return controls.map(({ key, label, owner, min, max, step, unit }) => {
    const id = `timeline-pilot-${key}`;
    const value = `${input[key]}${unit}`;
    return <div className="range-field" key={key}>
      <label htmlFor={id}>{label}<output htmlFor={id} aria-hidden="true">{value}</output></label>
      <small id={`${id}-owner`} className="range-owner">Fictional input. Actual value agreed by {owner} at mobilisation.</small>
      <input id={id} type="range" min={min} max={max} step={step} value={input[key]} aria-valuetext={value} aria-describedby={`${id}-owner`} onChange={(event) => onChange(key, event.currentTarget.valueAsNumber)} />
      <div className="range-ends" aria-hidden="true"><span>{min}{unit}</span><span>{max}{unit}</span></div>
    </div>;
  });
}

const initialAmounts = {
  rooms: String(exampleScenario.rooms),
  gain: String((exampleScenario.gainMinor ?? 0) / 100),
  subscription: String(exampleScenario.subscriptionClearedMinor / 100),
  revOps: String(exampleScenario.revOpsClearedMinor / 100),
};

type ScenarioChoices = Pick<Scenario, 'service' | 'dataPermission' | 'gainDuringFreePeriod' | 'evidence'>;
const initialState = {
  choices: {
    service: exampleScenario.service,
    dataPermission: exampleScenario.dataPermission,
    gainDuringFreePeriod: exampleScenario.gainDuringFreePeriod,
    evidence: exampleScenario.evidence,
  } satisfies ScenarioChoices,
  amounts: initialAmounts,
};

function toMinor(value: string) {
  const amount = Number(value);
  return Math.sign(amount) * Math.round(Math.abs(amount) * 100);
}

function readScenario({ choices, amounts }: typeof initialState): Scenario {
  return {
    ...choices,
    rooms: Number(amounts.rooms),
    gainMinor: amounts.gain === '' ? null : toMinor(amounts.gain),
    subscriptionClearedMinor: toMinor(amounts.subscription),
    revOpsClearedMinor: toMinor(amounts.revOps),
  };
}

function clampReceipts(state: typeof initialState) {
  const input = readScenario(state);
  const result = calculateScenario(input);
  return {
    ...state,
    amounts: {
      ...state.amounts,
      subscription: input.subscriptionClearedMinor === result.subscriptionClearedMinor ? state.amounts.subscription : String(result.subscriptionClearedMinor / 100),
      revOps: input.revOpsClearedMinor === result.revOpsClearedMinor ? state.amounts.revOps : String(result.revOpsClearedMinor / 100),
    },
  };
}

function AmountField({ id, label, value, onChange, max }: { id: string; label: string; value: string; onChange: (value: string) => void; max?: number }) {
  return <label className="scenario-field" htmlFor={id}>{label}
    <input id={id} type="number" step="0.01" min={max === undefined ? undefined : 0} max={max} value={value} onChange={(event) => onChange(event.currentTarget.value)} />
  </label>;
}

export function PilotScenario() {
  const [state, setState] = useState(initialState);
  const { amounts } = state;
  const input = readScenario(state);
  const update = <K extends keyof ScenarioChoices>(key: K, value: ScenarioChoices[K]) => setState((previous) => clampReceipts({ ...previous, choices: { ...previous.choices, [key]: value } }));
  const changeAmount = (key: keyof typeof amounts) => (value: string) => setState((previous) => clampReceipts({ ...previous, amounts: { ...previous.amounts, [key]: value } }));
  const services = acceptedServices(input.service);
  const result = calculateScenario(input);

  return <>
    <div className="proposal-notice"><span className="status-dot" /> One fictional hotel. Paid choices assume written acceptance after the free programme. All amounts exclude VAT.</div>
    <div className="calculator-layout">
      <div className="calculator-inputs">
        <div className="card-heading"><h2>Set the scenario</h2><button className="text-button" onClick={() => setState(initialState)}><RotateCcw size={14} /> Reset example</button></div>
        <label className="scenario-field" htmlFor="scenario-service">Services accepted in writing
          <select id="scenario-service" value={input.service} onChange={(event) => update('service', event.currentTarget.value as Scenario['service'])}>
            {Object.entries(serviceOptions).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
          </select>
        </label>
        {services.subscription && <>
          <label className="scenario-field" htmlFor="scenario-rooms">Hotel rooms
            <input id="scenario-rooms" type="number" min="1" step="1" value={amounts.rooms} onChange={(event) => changeAmount('rooms')(event.currentTarget.value)} />
          </label>
          <AmountField id="scenario-subscriptionCleared" label="Cleared subscription receipts (AED)" value={amounts.subscription} onChange={changeAmount('subscription')} max={result.subscriptionFeeMinor / 100} />
        </>}
        {services.revOps && <>
          <p className="scenario-hint">RevOps is optional revenue optimisation. No fixed RevOps-only price has been specified.</p>
          <AmountField id="scenario-gain" label="Attributable room revenue gain or loss (AED)" value={amounts.gain} onChange={changeAmount('gain')} />
          <label className="scenario-field" htmlFor="scenario-evidence">Evidence for the gain
            <select id="scenario-evidence" value={input.evidence} onChange={(event) => update('evidence', event.currentTarget.value as Scenario['evidence'])}>
              {Object.entries(evidenceOptions).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
            </select>
          </label>
          <label className="scenario-checkbox"><input type="checkbox" checked={input.dataPermission} onChange={(event) => update('dataPermission', event.currentTarget.checked)} /> Hotel gave permission to use the data</label>
          <label className="scenario-checkbox"><input type="checkbox" checked={input.gainDuringFreePeriod} onChange={(event) => update('gainDuringFreePeriod', event.currentTarget.checked)} /> Gain occurred during the free programme</label>
          {result.revOpsFeeMinor > 0 && <AmountField id="scenario-revOpsCleared" label="Cleared RevOps fees (AED)" value={amounts.revOps} onChange={changeAmount('revOps')} max={result.revOpsFeeMinor / 100} />}
        </>}
      </div>
      <div className="scenario-result" aria-live="polite" aria-atomic="true">
        <span className="eyebrow">One hotel · ex-VAT illustration</span>
        <p className="result-label">Total fund ledger allocation</p>
        <p className="result-total" data-testid="pool-result">{formatAed(result.totalAllocationMinor)}</p>
        <p className="result-description">From InnMetric’s own cleared receipts, not an extra hotel payment.</p>
        <dl className="result-breakdown">
          <div><dt>Monthly subscription price</dt><dd>{formatAed(result.subscriptionFeeMinor)}</dd></div>
          <div><dt>Cleared subscription receipts</dt><dd>{formatAed(result.subscriptionClearedMinor)}</dd></div>
          <div><dt>Subscription allocation ({subscriptionFundPercent}%)</dt><dd>{formatAed(result.subscriptionAllocationMinor)}</dd></div>
          <div><dt>Calculated RevOps fee</dt><dd>{formatAed(result.revOpsFeeMinor)}</dd></div>
          <div><dt>Cleared RevOps fees</dt><dd>{formatAed(result.revOpsClearedMinor)}</dd></div>
          <div><dt>RevOps allocation ({revOpsFundPercent}%)</dt><dd>{formatAed(result.revOpsAllocationMinor)}</dd></div>
          <div><dt>Cash transferred to fund</dt><dd>Not modelled</dd></div>
        </dl>
        {services.revOps && <p className="result-description">
          {evidenceOptions[input.evidence]}. {input.evidence === 'pending' && 'Outstanding step: independent review to reproduce the attributable gain.'}
          {result.gainMinor === null && ' No gain was entered.'}
          {result.gainMinor !== null && result.gainMinor < 0 && ` Recorded loss: ${formatAed(-result.gainMinor)}.`}
        </p>}
      </div>
    </div>
    <div className="method-note">
      <strong>How it works</strong>
      <p>{subscriptionPriceText}</p>
      <p>RevOps is {revOpsFeePercent}% of positive, eligible room revenue gain attributable to the agreed work and verified independently. Free-period gains and gains without permission or supporting evidence produce no fee in this illustration. A proposed evidence condition is at least {pilotDefaults.reconciliation}% reconciliation. Department liaison time is estimated at {pilotDefaults.liaisonHours} hours.</p>
      <p>Allocation uses cleared amounts up to the illustrated fees. The examples exclude credits and refunds; any adjustment follows the original fee stream’s share. A ledger allocation is not a cash transfer, which requires approved custody.</p>
    </div>
    <div className="proposal-table-wrap" role="region" aria-label="Worked allocation examples" tabIndex={0}>
      <table>
        <caption>Worked examples · one 100-room hotel, excluding VAT</caption>
        <thead><tr>{['Scenario', 'Subscription cleared', 'RevOps cleared', 'Subscription allocation', 'RevOps allocation', 'Total allocation'].map((label) => <th scope="col" key={label}>{label}</th>)}</tr></thead>
        <tbody>{workedCases.map(({ label, scenario }) => {
          const example = calculateScenario(scenario);
          return <tr key={label}><th scope="row">{label}</th><td>{formatAed(example.subscriptionClearedMinor)}</td><td>{formatAed(example.revOpsClearedMinor)}</td><td>{formatAed(example.subscriptionAllocationMinor)}</td><td>{formatAed(example.revOpsAllocationMinor)}</td><td>{formatAed(example.totalAllocationMinor)}</td></tr>;
        })}</tbody>
      </table>
    </div>
    <div className="method-note"><strong>Both fees paid in full</strong><p>{approvedExampleText}</p></div>
  </>;
}

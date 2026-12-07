import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  acceptedServices, approvedExampleText, calculateScenario, evidenceOptions, exampleScenario,
  formatAed, fundPercent, minimumRevOpsOnlyMonths, revOpsFeePercent, serviceOptions, subscriptionPriceText,
  workedCases, type Scenario,
} from './calculator';

const evidenceLabels = {
  none: 'Unavailable',
  indicative: 'Indicative',
  evidenced: 'Evidenced · review not required',
  pending: 'Independent review pending',
  verified: 'Independently verified',
} satisfies Record<Scenario['evidence'], string>;

const initialAmounts = {
  rooms: String(exampleScenario.rooms),
  gain: String((exampleScenario.monthlyGainsMinor[0] ?? 0) / 100),
  gain2: String((exampleScenario.monthlyGainsMinor[1] ?? 0) / 100),
  gain3: String((exampleScenario.monthlyGainsMinor[2] ?? 0) / 100),
  priorGain: String(exampleScenario.priorGainMinor / 100),
  priorAssessed: String(exampleScenario.priorAssessedMinor / 100),
  priorOnboardingCredit: String(exampleScenario.priorOnboardingCreditMinor / 100),
  subscription: String(exampleScenario.subscriptionClearedMinor / 100),
  onboarding: String(exampleScenario.onboardingClearedMinor / 100),
  revOps: String(exampleScenario.revOpsClearedMinor / 100),
};

type ScenarioChoices = Pick<Scenario, 'service' | 'dataPermission' | 'gainDuringFreePeriod' | 'quarterClosed' | 'evidence'>;
const initialState = {
  choices: {
    service: exampleScenario.service,
    dataPermission: exampleScenario.dataPermission,
    gainDuringFreePeriod: exampleScenario.gainDuringFreePeriod,
    quarterClosed: exampleScenario.quarterClosed,
    evidence: exampleScenario.evidence,
  } satisfies ScenarioChoices,
  amounts: initialAmounts,
};

function toMinor(value: string) {
  const amount = Number(value);
  return Math.sign(amount) * Math.round(Math.abs(amount) * 100);
}

function readScenario({ choices, amounts }: typeof initialState): Scenario {
  const month = (gain: string) => gain === '' ? null : toMinor(gain);
  return {
    ...choices,
    rooms: Number(amounts.rooms),
    monthlyGainsMinor: [month(amounts.gain), month(amounts.gain2), month(amounts.gain3)],
    priorGainMinor: toMinor(amounts.priorGain),
    priorAssessedMinor: toMinor(amounts.priorAssessed),
    priorOnboardingCreditMinor: toMinor(amounts.priorOnboardingCredit),
    subscriptionClearedMinor: toMinor(amounts.subscription),
    onboardingClearedMinor: toMinor(amounts.onboarding),
    revOpsClearedMinor: toMinor(amounts.revOps),
  };
}

function receiptValue(raw: string, clearedMinor: number) {
  return toMinor(raw) === clearedMinor ? raw : String(clearedMinor / 100);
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
  const update = <K extends keyof ScenarioChoices>(key: K, value: ScenarioChoices[K]) => setState((previous) => ({ ...previous, choices: { ...previous.choices, [key]: value } }));
  const changeAmount = (key: keyof typeof amounts) => (value: string) => setState((previous) => ({ ...previous, amounts: { ...previous.amounts, [key]: value } }));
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
        {(services.subscription || services.onboarding) &&
          <label className="scenario-field" htmlFor="scenario-rooms">Hotel rooms
            <input id="scenario-rooms" type="number" min="1" step="1" value={amounts.rooms} onChange={(event) => changeAmount('rooms')(event.currentTarget.value)} />
          </label>
        }
        {services.subscription &&
          <AmountField id="scenario-subscriptionCleared" label="Cleared subscription receipts (AED)" value={receiptValue(amounts.subscription, result.subscriptionClearedMinor)} onChange={changeAmount('subscription')} max={result.subscriptionFeeMinor / 100} />
        }
        {services.onboarding && <>
          <p className="scenario-hint">RevOps only has no subscription, a {minimumRevOpsOnlyMonths}-month minimum term and one onboarding charge of half the monthly subscription for this room band.</p>
          <AmountField id="scenario-onboardingCleared" label="Cleared onboarding fee to date (AED)" value={receiptValue(amounts.onboarding, result.onboardingClearedMinor)} onChange={changeAmount('onboarding')} max={result.onboardingFeeMinor / 100} />
        </>}
        {services.revOps && <>
          <p className="scenario-hint">Enter each month’s eligible, undisputed attributable room revenue gain or loss.</p>
          <AmountField id="scenario-gain" label="Month 1 gain or loss (AED)" value={amounts.gain} onChange={changeAmount('gain')} />
          <AmountField id="scenario-gain2" label="Month 2 gain or loss (AED)" value={amounts.gain2} onChange={changeAmount('gain2')} />
          <AmountField id="scenario-gain3" label="Month 3 gain or loss (AED)" value={amounts.gain3} onChange={changeAmount('gain3')} />
          <details>
            <summary className="scenario-hint">Earlier quarters (if applicable)</summary>
            <AmountField id="scenario-priorGain" label="Prior cumulative gain or loss (AED)" value={amounts.priorGain} onChange={changeAmount('priorGain')} />
            <AmountField id="scenario-priorAssessed" label="Prior net fees assessed, before onboarding credit (AED)" value={amounts.priorAssessed} onChange={changeAmount('priorAssessed')} />
            {services.onboarding && <AmountField id="scenario-priorOnboardingCredit" label="Onboarding credit already used (AED)" value={amounts.priorOnboardingCredit} onChange={changeAmount('priorOnboardingCredit')} />}
          </details>
          <div className="scenario-field">
            <label htmlFor="scenario-evidence">Evidence for the gain</label>
            <select id="scenario-evidence" aria-describedby="scenario-evidence-detail" value={input.evidence} onChange={(event) => update('evidence', event.currentTarget.value as Scenario['evidence'])}>
              {Object.entries(evidenceLabels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
            </select>
            <span id="scenario-evidence-detail" className="scenario-hint">{evidenceOptions[input.evidence]}.</span>
          </div>
          <label className="scenario-checkbox"><input type="checkbox" checked={input.dataPermission} onChange={(event) => update('dataPermission', event.currentTarget.checked)} /> Hotel gave permission to use the data</label>
          <label className="scenario-checkbox"><input type="checkbox" checked={input.gainDuringFreePeriod} onChange={(event) => update('gainDuringFreePeriod', event.currentTarget.checked)} /> Gain occurred during the free programme</label>
          <label className="scenario-checkbox"><input type="checkbox" checked={input.quarterClosed} onChange={(event) => update('quarterClosed', event.currentTarget.checked)} /> Three-month billing period closed</label>
          {result.revOpsBalanceMinor > 0 && <AmountField id="scenario-revOpsCleared" label="Cleared RevOps fees (AED)" value={receiptValue(amounts.revOps, result.revOpsClearedMinor)} onChange={changeAmount('revOps')} max={result.revOpsBalanceMinor / 100} />}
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
          <div><dt>Subscription allocation ({fundPercent}%)</dt><dd>{formatAed(result.subscriptionAllocationMinor)}</dd></div>
          {services.onboarding && <>
            <div><dt>One-off onboarding charge</dt><dd>{formatAed(result.onboardingFeeMinor)}</dd></div>
            <div><dt>Cleared onboarding fee to date</dt><dd>{formatAed(result.onboardingClearedMinor)}</dd></div>
            <div><dt>Onboarding allocation ({fundPercent}%)</dt><dd>{formatAed(result.onboardingAllocationMinor)}</dd></div>
          </>}
          {services.revOps && <div><dt>Cumulative engagement gain or loss</dt><dd>{result.cumulativeGainMinor === null ? 'Unavailable' : formatAed(result.cumulativeGainMinor)}</dd></div>}
          <div><dt>Calculated quarterly RevOps fee</dt><dd>{formatAed(result.revOpsFeeMinor)}</dd></div>
          {services.onboarding && <>
            <div><dt>Onboarding credit applied</dt><dd>{formatAed(result.onboardingCreditMinor)}</dd></div>
            <div><dt>RevOps fee after onboarding credit</dt><dd>{formatAed(result.revOpsBalanceMinor)}</dd></div>
          </>}
          {result.revOpsOverassessmentMinor > 0 && <div><dt>Potential adjustment to prior RevOps fees</dt><dd>{formatAed(result.revOpsOverassessmentMinor)}</dd></div>}
          <div><dt>Cleared RevOps fees</dt><dd>{formatAed(result.revOpsClearedMinor)}</dd></div>
          <div><dt>RevOps allocation ({fundPercent}%)</dt><dd>{formatAed(result.revOpsAllocationMinor)}</dd></div>
          <div><dt>Cash transferred to fund</dt><dd>Not modelled</dd></div>
        </dl>
        {services.revOps && <p className="result-description">
          {evidenceOptions[input.evidence]}. {input.evidence === 'pending' && 'Outstanding step: independent review to reproduce the attributable gain.'}
          {!input.quarterClosed && ' The billing period is not closed.'}
          {result.gainMinor === null && ' One or more monthly results are missing.'}
          {result.gainMinor !== null && result.gainMinor < 0 && ` Recorded quarterly loss: ${formatAed(-result.gainMinor)}.`}
        </p>}
      </div>
    </div>
    <div className="method-note">
      <strong>How it works</strong>
      <p>{subscriptionPriceText}</p>
      <p>Every three months, the RevOps fee is {revOpsFeePercent}% of the positive cumulative eligible gain from the agreed work, less fees already assessed. Losses offset gains. Hotel finance signs each month; where independent review applies, billing waits for the reviewer to reproduce the claim. Free-period gains, unconsented data and Indicative or Unavailable results cannot support a fee.</p>
      <p>This illustration applies cleared onboarding as credit against later RevOps fees, up to the fee and only once. Onboarding is not refunded if no RevOps fee ever becomes due. Applying credit reduces the later cash receipt; it does not count as a second receipt.</p>
      <p>The ledger allocates {fundPercent}% of cleared subscription, onboarding and RevOps fees, excluding VAT. Enter net receipts after any refunds or credits; a refund or credit reduces the original allocation at {fundPercent}%. The amounts combine one subscription month, one RevOps quarter and any one-off onboarding received; they are not cash transfers.</p>
    </div>
    <div className="proposal-table-wrap" role="region" aria-label="Worked allocation examples" tabIndex={0}>
      <table>
        <caption>Worked examples · one 100-room hotel, excluding VAT</caption>
        <thead><tr>{['Scenario', 'Subscription cleared', 'Onboarding cleared', 'RevOps cleared', 'Total ledger allocation'].map((label) => <th scope="col" key={label}>{label}</th>)}</tr></thead>
        <tbody>{workedCases.map(({ label, scenario }) => {
          const example = calculateScenario(scenario);
          return <tr key={label}><th scope="row">{label}</th><td>{formatAed(example.subscriptionClearedMinor)}</td><td>{formatAed(example.onboardingClearedMinor)}</td><td>{formatAed(example.revOpsClearedMinor)}</td><td>{formatAed(example.totalAllocationMinor)}</td></tr>;
        })}</tbody>
      </table>
    </div>
    <div className="method-note"><strong>Both fees paid in full</strong><p>{approvedExampleText}</p></div>
  </>;
}

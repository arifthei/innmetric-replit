import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Check, Copy, Printer, RotateCcw } from 'lucide-react';
import { calculateScenario, exampleScenario, type Scenario } from './calculator';
import { questions, sections, type SectionId } from './content';
import { EvidencePack, WaveCalendar } from './DeliveryExhibits';
import { PilotControls, PilotScenario } from './PilotScenario';
import { pilotDefaults, pilotSchedule } from './wave-plan';

const aed = (value: number) => `AED ${new Intl.NumberFormat('en-AE', { maximumFractionDigits: 2 }).format(value)}`;
const getSection = (): SectionId => sections.find((section) => section.id === window.location.hash.slice(1))?.id ?? 'roadmap';

function Calculator() {
  const [input, setInput] = useState<Scenario>({ ...exampleScenario });
  const result = calculateScenario(input);
  const update = (key: keyof Scenario, value: string, max: number) => {
    setInput((previous) => ({ ...previous, [key]: Math.min(max, Math.max(0, Number(value) || 0)) }));
  };
  const controls: { key: keyof Scenario; label: string; max: number; step: number; format: (n: number) => string }[] = [
    { key: 'hotels', label: 'Eligible hotels', max: 100, step: 1, format: String },
    { key: 'takeUp', label: 'Subscription take-up', max: 100, step: 1, format: (n) => `${n}%` },
    { key: 'monthlyFee', label: 'Average monthly subscription', max: 10000, step: 50, format: aed },
    { key: 'collection', label: 'Invoiced income collected', max: 100, step: 1, format: (n) => `${n}%` },
    { key: 'poolShare', label: 'Share of collected income to pool', max: 100, step: 1, format: (n) => `${n}%` },
  ];

  return <>
    <div className="proposal-notice"><span className="status-dot" /> Illustrative inputs only. Owner: InnMetric commercial lead for subscription inputs; Department finance and InnMetric finance for fund inputs; Department sponsor and programme lead for pilot size. Actual values: TBD.</div>
    <div className="calculator-layout">
      <div className="calculator-inputs">
        <div className="card-heading"><h3>Set the scenario</h3><button className="text-button" onClick={() => setInput({ ...exampleScenario })}><RotateCcw size={14} /> Reset example</button></div>
        {controls.map((control) => <div className="range-field" key={control.key}>
          <label htmlFor={`scenario-${control.key}`}>{control.label}<output htmlFor={`scenario-${control.key}`}>{control.format(input[control.key])}</output></label>
          <input id={`scenario-${control.key}`} type="range" min="0" max={control.max} step={control.step} value={input[control.key]} onChange={(event) => update(control.key, event.target.value, control.max)} />
          <div className="range-ends" aria-hidden="true"><span>{control.format(0)}</span><span>{control.format(control.max)}</span></div>
        </div>)}
        <fieldset className="threshold-fields"><legend>Both example start thresholds must be met</legend>
          <label htmlFor="min-hotels">Minimum paying hotels<input id="min-hotels" type="number" min="0" max="100" step="1" value={input.minHotels} onChange={(event) => update('minHotels', event.target.value, 100)} /></label>
          <label htmlFor="min-collected">Minimum monthly collected · AED<input id="min-collected" type="number" min="0" max="1000000" step="1" value={input.minCollected} onChange={(event) => update('minCollected', event.target.value, 1000000)} /></label>
        </fieldset>
      </div>
      <div className="scenario-result" aria-live="polite" aria-atomic="true">
        <span className="eyebrow">Phase 2 · monthly illustration</span>
        <p className="result-label">Potential supplier pool</p><p className="result-total" data-testid="pool-result">{aed(result.pool)}</p>
        <p className="result-description">From InnMetric’s collected subscription income. Not an extra hotel payment.</p>
        <div className={`threshold-status ${result.thresholdMet ? 'met' : ''}`}><span className="status-dot" />{result.thresholdMet ? 'Both example thresholds met' : 'Example thresholds not met — no contribution'}</div>
        <dl className="result-breakdown">
          <div><dt>Paying hotels <small>rounded down</small></dt><dd>{result.payingHotels}</dd></div>
          <div><dt>Monthly invoiced</dt><dd>{aed(result.invoiced)}</dd></div>
          <div><dt>Monthly collected</dt><dd>{aed(result.collected)}</dd></div>
          <div><dt>InnMetric income after contribution <small>before costs and tax</small></dt><dd>{aed(result.retained)}</dd></div>
        </dl>
        <div className="pilot-zero"><span>Pilot pool balance & transfers</span><strong>AED 0</strong><small>Always. This illustration applies only to a separately approved phase 2.</small></div>
      </div>
    </div>
    <div className="method-note"><strong>Calculation</strong><p>Paying hotels = floor(hotels × take-up). Collected = paying hotels × monthly fee × collection rate. Pool = collected × pool share only when both thresholds are met; otherwise AED 0.</p><p>Subscription-income basis only. No performance fees, supplier payments, taxes or delivery costs are modelled. Department approval, cleared receipts and agreed instalments are still required.</p></div>
  </>;
}

export function ProposalApp() {
  const [active, setActive] = useState<SectionId>(getSection);
  const [copied, setCopied] = useState(false);
  const [pilotInput, setPilotInput] = useState(pilotDefaults);
  const schedule = pilotSchedule(pilotInput);
  const updatePilotInput = (key: keyof typeof pilotDefaults, value: number) => {
    setPilotInput((previous) => ({ ...previous, [key]: value }));
  };
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const tabList = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const index = sections.findIndex((section) => section.id === active);

  useEffect(() => {
    const sync = () => setActive(getSection());
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);
  useEffect(() => {
    setCopied(false);
    const list = tabList.current;
    const tab = tabRefs.current[sections.findIndex((section) => section.id === active)];
    if (!list || !tab || list.scrollWidth <= list.clientWidth) return;
    // Reveal deep-linked mobile tabs without scrolling the document away from the content.
    const offset = tab.getBoundingClientRect().left - list.getBoundingClientRect().left;
    if (offset < 0 || offset + tab.offsetWidth > list.clientWidth) {
      list.scrollLeft += offset - (list.clientWidth - tab.offsetWidth) / 2;
    }
  }, [active]);

  const navigate = (id: SectionId, focusContent = false) => {
    setActive(id);
    window.history.replaceState(null, '', `#${id}`);
    if (focusContent) requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
  };
  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>, current: number) => {
    let next = current;
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (current + 1) % sections.length;
    else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (current + sections.length - 1) % sections.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = sections.length - 1;
    else return;
    event.preventDefault();
    navigate(sections[next].id);
    tabRefs.current[next]?.focus();
  };
  const copyLink = async () => {
    try { await navigator.clipboard.writeText(window.location.href); setCopied(true); }
    catch { setCopied(false); }
  };

  return <div className="proposal-shell">
    <a className="skip-link" href="#proposal-content" onClick={(event) => {
      event.preventDefault();
      document.getElementById('proposal-content')?.focus();
    }}>Skip to proposal</a>
    <header className="proposal-header">
      <a href="https://innmetric.com/" className="wordmark" aria-label="InnMetric home"><span />innmetric</a>
      <div className="header-context"><span>FUJAIRAH</span><span className="header-rule" />Hotel Distribution Pilot</div>
      <div className="header-actions"><button onClick={copyLink} className="icon-button" aria-label={copied ? 'Section link copied' : 'Copy section link'}>{copied ? <Check size={16} /> : <Copy size={16} />}<span aria-live="polite">{copied ? 'Copied' : 'Copy link'}</span></button><button onClick={() => window.print()} className="icon-button"><Printer size={16} /><span>Print proposal</span></button></div>
    </header>
    <div className="proposal-body">
      <aside className="proposal-sidebar">
        <div className="sidebar-title"><span className="eyebrow">Project proposal</span><p>Fujairah<br />Tourism & Antiquities</p></div>
        <nav aria-label="Proposal sections"><div ref={tabList} className="proposal-tabs" role="tablist" aria-label="Proposal sections" aria-orientation="vertical">
          {sections.map((section, i) => <div className="nav-item" key={section.id}>
            {(i === 0 || section.group !== sections[i - 1].group) && <p className="nav-group">{section.group}</p>}
            <button id={`tab-${section.id}`} ref={(element) => { tabRefs.current[i] = element; }} role="tab" aria-selected={active === section.id} aria-controls={`panel-${section.id}`} tabIndex={active === section.id ? 0 : -1} onKeyDown={(event) => onTabKey(event, i)} onClick={() => navigate(section.id)}><span className="nav-number">{String(i + 1).padStart(2, '0')}</span><span>{section.label}</span>{active === section.id && <ArrowUpRight size={14} />}</button>
          </div>)}
        </div></nav>
        <a className="demo-link" href="/collab/" target="_blank" rel="noreferrer">Open synthetic walkthrough <ArrowUpRight size={14} /></a>
      </aside>
      <main id="proposal-content" className="proposal-main" tabIndex={-1}>
        <div className="document-line"><span>INNMETRIC PROPOSAL TO THE DEPARTMENT</span><span>Proposal · for discussion</span></div>
        {sections.map((section) => <section key={section.id} id={`panel-${section.id}`} className="proposal-section" role="tabpanel" aria-labelledby={`tab-${section.id}`} hidden={active !== section.id} tabIndex={0}>
          <div className="section-heading"><span className="eyebrow">{section.eyebrow}</span><h1 ref={active === section.id ? heading : undefined} tabIndex={-1}>{section.title}</h1><p className="section-summary">{section.summary}</p></div>
          {section.id === 'roadmap' && <>
            <div className="pilot-metrics"><div><span>Hotel participation</span><strong>Voluntary</strong><p>Fee-free period; dates TBD — confirmed by the commercial lead</p></div><div><span>Department funding</span><strong><small>AED</small> 0</strong><p>No budget or hotel subsidy</p></div><div><span>First wave</span><strong>To agree</strong><p>Cohort size: TBD — confirmed by the programme lead and Department sponsor</p></div></div>
            <div className="section-divider"><span>The roadmap</span><ArrowDown size={15} /></div>
          </>}
          {section.table && <div className="proposal-table-wrap" role="region" aria-label={section.table.title} tabIndex={0}><table><caption>{section.table.title}</caption><thead><tr>{section.table.headers.map((label) => <th key={label} scope="col">{label}</th>)}</tr></thead><tbody>{section.table.rows.map((row) => <tr key={row[0]}>{row.map((cell, i) => i === 0 ? <th key={i} scope="row">{cell}</th> : <td key={i}>{cell}</td>)}</tr>)}</tbody></table></div>}
          {section.cards && <div className={`proposal-cards ${section.id === 'roadmap' ? 'roadmap-cards' : ''}`}>{section.cards.map((card) => <article className="proposal-card" key={card.title}>{card.label && <span className="card-label">{card.label}</span>}<h2>{card.title}</h2><ul>{card.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul></article>)}</div>}
          {section.note && <div className="method-note"><strong>{section.id === 'roadmap' ? 'The decision to start' : 'Boundary / to confirm'}</strong><p>{section.note}</p></div>}
          {section.id === 'timeline' && <WaveCalendar schedule={schedule}><PilotControls input={pilotInput} onChange={updatePilotInput} scope="timeline" /></WaveCalendar>}
          {section.id === 'implementation' && <EvidencePack />}
          {section.id === 'questions' && <div className="question-list">{questions.map((question, i) => <details key={question.title} open={i === 0}><summary><span>{String(i + 1).padStart(2, '0')}</span>{question.title}<span className="question-plus" aria-hidden="true" /></summary><div className="question-answer"><p>{question.answer}</p><button className="text-button" onClick={() => navigate(question.target, true)}>See {sections.find((s) => s.id === question.target)?.label}<ArrowRight size={14} /></button></div></details>)}</div>}
          {section.id === 'calculator' && <><PilotScenario schedule={schedule} onReset={() => setPilotInput(pilotDefaults)}><PilotControls input={pilotInput} onChange={updatePilotInput} scope="calculator" /></PilotScenario><Calculator /></>}
        </section>)}
        <div className="section-pagination"><button className="text-button" disabled={index === 0} onClick={() => navigate(sections[index - 1].id, true)}><ArrowLeft size={15} />Previous</button><span>{String(index + 1).padStart(2, '0')} / {sections.length}</span><button className="next-button" disabled={index === sections.length - 1} onClick={() => navigate(sections[index + 1].id, true)}>{index < sections.length - 1 ? sections[index + 1].label : 'End of proposal'}<ArrowRight size={15} /></button></div>
        <footer className="proposal-footer"><span>Prepared for Fujairah Tourism and Antiquities Department</span><span>InnMetric · Proposal, not a signed agreement</span></footer>
      </main>
    </div>
  </div>;
}

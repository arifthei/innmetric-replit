import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Check, Copy, Printer } from 'lucide-react';
import { questions, sections, type ProposalTable, type SectionId } from './content';
import { EvidencePack, WaveCalendar } from './DeliveryExhibits';
import { PilotScenario } from './PilotScenario';

const questionId = (index: number) => `question-${index + 1}`;
function ProposalDataTable({ table }: { table: ProposalTable }) {
  return <div className="proposal-table-wrap" role="region" aria-label={table.title} tabIndex={0}>
    <table><caption>{table.title}</caption><thead><tr>{table.headers.map((label) => <th key={label} scope="col">{label}</th>)}</tr></thead>
      <tbody>{table.rows.map(([label, ...cells], rowIndex) => {
        const link = table.rowLinks?.[rowIndex];
        return <tr key={label}><th scope="row">{link ? <a href={link}>{label}</a> : label}</th>{cells.map((cell, i) => <td key={i}>{cell}</td>)}</tr>;
      })}</tbody>
    </table>
  </div>;
}

const getDestination = (): { section: SectionId; question: number } => {
  const hash = window.location.hash.slice(1);
  const question = questions.findIndex((_, index) => hash === questionId(index));
  const section = question >= 0 ? 'questions' : sections.find((section) => section.id === hash)?.id ?? 'roadmap';
  return { section, question };
};

export function ProposalApp() {
  const [destination, setDestination] = useState(getDestination);
  const { section: active } = destination;
  const [copied, setCopied] = useState(false);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const tabList = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const index = sections.findIndex((section) => section.id === active);

  useEffect(() => {
    const sync = () => setDestination(getDestination());
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('popstate', sync);
    };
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
  useEffect(() => {
    if (destination.question < 0) return;
    const answer = document.querySelector<HTMLDetailsElement>(`#${questionId(destination.question)}`);
    if (!answer) return;
    answer.open = true;
    answer.scrollIntoView({ block: 'start' });
  }, [destination]);

  const navigate = (id: SectionId, focusContent = false) => {
    setDestination({ section: id, question: -1 });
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
        <div className="sidebar-title"><span className="eyebrow">InnMetric proposal to</span><p>Fujairah<br />Tourism & Antiquities</p></div>
        <nav aria-label="Proposal sections"><div ref={tabList} className="proposal-tabs" role="tablist" aria-label="Proposal sections" aria-orientation="vertical">
          {sections.map((section, i) => <div className="nav-item" key={section.id}>
            {(i === 0 || section.group !== sections[i - 1].group) && <p className="nav-group">{section.group}</p>}
            <button id={`tab-${section.id}`} ref={(element) => { tabRefs.current[i] = element; }} role="tab" aria-selected={active === section.id} aria-controls={`panel-${section.id}`} tabIndex={active === section.id ? 0 : -1} onKeyDown={(event) => onTabKey(event, i)} onClick={() => navigate(section.id)}><span className="nav-number">{String(i + 1).padStart(2, '0')}</span><span>{section.label}</span>{active === section.id && <ArrowUpRight size={14} />}</button>
          </div>)}
        </div></nav>
      </aside>
      <main id="proposal-content" className="proposal-main" tabIndex={-1}>
        <div className="document-line"><span>INNMETRIC PROPOSAL TO THE DEPARTMENT</span><span>Preliminary proposal · for discussion</span></div>
        {sections.map((section) => <section key={section.id} id={`panel-${section.id}`} className="proposal-section" role="tabpanel" aria-labelledby={`tab-${section.id}`} hidden={active !== section.id} tabIndex={0}>
          <div className="section-heading"><span className="eyebrow">{section.eyebrow}</span><h1 ref={active === section.id ? heading : undefined} tabIndex={-1}>{section.title}</h1><p className="section-summary">{section.summary}</p></div>
          {section.id === 'roadmap' && <>
            <div className="pilot-metrics"><div><span>Common free offer</span><strong>45 <small>days</small></strong><p>One shared window from Day 1; voluntary hotel choice</p></div><div><span>Department funding</span><strong><small>AED</small> 0</strong><p>No budget or hotel subsidy; InnMetric funds delivery</p></div><div><span>Day-45 deliverable</span><strong>Readout</strong><p>Aggregate findings, hotel reports and next-step decision</p></div></div>
            <div className="roadmap-routes" aria-label="Direct routes to key proposal sections">
              <span>Jump to:</span>
              {(['implementation', 'timeline', 'team', 'benefits', 'questions'] as SectionId[]).map((target) => <button key={target} className="text-button" onClick={() => navigate(target, true)}>{sections.find((s) => s.id === target)?.label}<ArrowRight size={13} /></button>)}
            </div>
            <div className="section-divider"><span>Department decisions and offer</span><ArrowDown size={15} /></div>
          </>}
          {section.table && <ProposalDataTable table={section.table} />}
          {section.cards && <div className={`proposal-cards ${section.id === 'roadmap' ? 'roadmap-cards' : ''}`}>{section.cards.map((card) => <article className="proposal-card" key={card.title}>{card.label && <span className="card-label">{card.label}</span>}<h2>{card.title}</h2><ul>{card.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul></article>)}</div>}
          {section.note && <div className="method-note"><strong>{section.id === 'roadmap' ? 'Shape the launch timetable' : 'Boundary / to confirm'}</strong><p>{section.note}</p></div>}
          {section.id === 'timeline' && <WaveCalendar />}
          {section.id === 'implementation' && <EvidencePack />}
          {section.tables?.map((table) => <ProposalDataTable key={table.title} table={table} />)}
          {section.id === 'questions' && <div className="question-list">{questions.map((question, i) => <details id={questionId(i)} key={question.title} open={i === 0}><summary><span>{String(i + 1).padStart(2, '0')}</span>{question.title}<span className="question-plus" aria-hidden="true" /></summary><div className="question-answer"><p>{question.answer}</p><button className="text-button" onClick={() => navigate(question.target, true)}>See {sections.find((s) => s.id === question.target)?.label}<ArrowRight size={14} /></button></div></details>)}</div>}
          {section.id === 'calculator' && <PilotScenario />}
        </section>)}
        <div className="section-pagination"><button className="text-button" disabled={index === 0} onClick={() => navigate(sections[index - 1].id, true)}><ArrowLeft size={15} />Previous</button><span>{String(index + 1).padStart(2, '0')} / {sections.length}</span><button className="next-button" disabled={index === sections.length - 1} onClick={() => navigate(sections[index + 1].id, true)}>{index < sections.length - 1 ? sections[index + 1].label : 'End of proposal'}<ArrowRight size={15} /></button></div>
        <footer className="proposal-footer"><span>Prepared for Fujairah Tourism and Antiquities Department</span><span>InnMetric · Preliminary proposal, not a signed agreement</span></footer>
      </main>
    </div>
  </div>;
}

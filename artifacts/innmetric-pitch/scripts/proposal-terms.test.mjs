import assert from 'node:assert/strict';
import test from 'node:test';
import { questions, sections } from '../src/proposal/content.ts';

test('measurement and terms do not fix the adjustable pilot assumptions', () => {
  const terms = sections.filter(({ id }) => ['commercial', 'measurement', 'questions'].includes(id));
  const copy = JSON.stringify([terms, questions]);
  assert.doesNotMatch(copy, /90%|50 founder-hours|12\.5|(?:five|5) hotels|Day (?:129|139)/i);

  const measurement = terms.find(({ id }) => id === 'measurement');
  assert.match(JSON.stringify(measurement), /InnMetric’s technical lead/);
  assert.ok(questions.some(({ target, answer }) => target === 'team' && /The Department .*confirms liaison time/.test(answer)));
});

test('verification and pilot measures use the agreed reconciliation threshold', () => {
  const reconciliationCopy = JSON.stringify(sections.filter(({ id }) => ['verification', 'kpis'].includes(id)));
  assert.match(reconciliationCopy, /agreed revenue reconciliation threshold/);
  assert.match(reconciliationCopy, /See the Scenario Calculator for the proposed reconciliation threshold/);
  assert.doesNotMatch(reconciliationCopy, /90%/);
});

test('public proposal copy reports measures without scores or self-assessment', () => {
  assert.doesNotMatch(JSON.stringify([sections, questions]), /\b(?:scores?|scorecard|scoring|self[- ]assessment|85\s*(?:\/|out of)\s*100)\b/i);
});

test('the Roadmap and Q&A do not pitch a separate visitor-feedback service', () => {
  const roadmap = sections.find(({ id }) => id === 'roadmap');
  assert.doesNotMatch(JSON.stringify([roadmap, questions]), /visitor[- ]feedback|visitor programmes/i);
});

test('answers separate voluntary fee-free participation, two verified gains and live access', () => {
  const [commitments, noFunding, commercial] = questions;
  assert.match(commitments.answer, /introduce eligible volunteers/);
  assert.match(noFunding.answer, /AED 0.*non-Department payer/);
  assert.match(commercial.answer, /neither a service fee nor a performance fee.*separate written opt-in/);
  assert.match(commercial.answer, /independently verified cost savings and attributable revenue gain measured separately/);
  assert.match(questions.find(({ target }) => target === 'data').answer, /Before any live access.*data processing schedule/);
  assert.doesNotMatch(JSON.stringify([sections, questions]), /required free participation|AED 530|Day 46|only to independently verified room-night/i);
});

test('fund terms distinguish accrual, custody and cash in the proposal and answer', () => {
  const commercial = sections.find(({ id }) => id === 'commercial');
  const fund = questions.find(({ title }) => title.includes('collected funds'));
  for (const copy of [JSON.stringify(commercial), fund.answer]) {
    assert.match(copy, /no accrual or transfer during the fee-free pilot/i);
    assert.match(copy, /first paid month.*cleared InnMetric service and performance fee receipts/);
    assert.match(copy, /track accrued sums separately.*Do not transfer, spend or count them as fund cash/);
    assert.match(copy, /final treatment if custody never opens: TBD/);
  }
  assert.match(JSON.stringify(commercial), /Legal options annex.*Department account.*Neutral custodian/s);
});

test('only a Department request can trigger external review without blocking the pilot', () => {
  const verification = sections.find(({ id }) => id === 'verification');
  const review = questions.find(({ target }) => target === 'verification');
  for (const copy of [JSON.stringify(verification), review.answer]) {
    assert.match(copy, /only if the Department requests one and scope, cost and a non-Department payer are agreed/);
  }
  assert.match(JSON.stringify(verification), /the pilot and reconciliation may proceed/);
  assert.match(review.answer, /No independent reproduction means no performance fee/);
});

test('annexes distinguish unconfirmed live evidence and data terms from synthetic examples', () => {
  const implementation = sections.find(({ id }) => id === 'implementation');
  const data = sections.find(({ id }) => id === 'data');
  assert.match(JSON.stringify(implementation), /Evidence annex.*Publishable sources and references: TBD.*not proof of prior results/);
  assert.match(JSON.stringify(data), /Data annex.*Hosting and incident response.*notification deadline: TBD/);
});

test('KPIs include outside-control sales, recovered bookings and approved fund cash movements', () => {
  const kpis = sections.find(({ id }) => id === 'kpis');
  assert.match(JSON.stringify(kpis), /Outside-control sales share.*Recovered bookings.*AED transferred to the fund.*AED paid to eligible local suppliers/);
});

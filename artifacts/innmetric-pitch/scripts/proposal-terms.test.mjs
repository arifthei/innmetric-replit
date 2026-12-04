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

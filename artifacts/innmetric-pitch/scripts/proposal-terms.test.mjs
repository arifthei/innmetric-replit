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

test('public proposal copy reports measures without scores or self-assessment', () => {
  assert.doesNotMatch(JSON.stringify([sections, questions]), /\b(?:scores?|scorecard|scoring|self[- ]assessment|85\s*(?:\/|out of)\s*100)\b/i);
});

test('the Roadmap and Q&A do not pitch a separate visitor-feedback service', () => {
  const roadmap = sections.find(({ id }) => id === 'roadmap');
  assert.doesNotMatch(JSON.stringify([roadmap, questions]), /visitor[- ]feedback|visitor programmes/i);
});

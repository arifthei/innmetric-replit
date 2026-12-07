import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { calculateScenario, exampleScenario, subscriptionBands, workedCases } from '../src/proposal/calculator.ts';
import { freeDays, questions, sections } from '../src/proposal/content.ts';

const monthlyFees = subscriptionBands.map(({ monthlyMinor }, index) => ({
  usd: [549, 829, 1249, 1749][index], aed: monthlyMinor / 100,
}));

const all = JSON.stringify([sections, questions]);
const section = (id) => JSON.stringify(sections.find((s) => s.id === id));
const proposalAppSource = fs.readFileSync(
  path.resolve(import.meta.dirname, '../src/proposal/ProposalApp.tsx'),
  'utf8',
);
const exhibitsSource = fs.readFileSync(
  path.resolve(import.meta.dirname, '../src/proposal/DeliveryExhibits.tsx'),
  'utf8',
);

test('no open TBD markers, USD mentions or 12.5-hour estimates remain in the proposal copy', () => {
  assert.doesNotMatch(all, /\bTBD\b/);
  assert.doesNotMatch(all, /\bUSD\b/);
  assert.doesNotMatch(all, /12\.5/);
});

test('copy follows the site lint rules', () => {
  assert.doesNotMatch(all, /—|–/);
  assert.doesNotMatch(all, /, (?:and|or)\b/);
  assert.doesNotMatch(all, /villa|first cohort|guaranteed revenue|occupancy growth/i);
});

test('no stale commercial or rolling-wave terms or /collab links remain on /fujairah', () => {
  assert.doesNotMatch(all, /AED 1,954\.50|50% of .*RevOps|5 \+ 5 midpoint|two fee-free months|first two months/i);
  assert.doesNotMatch(exhibitsSource, /AED 1,954\.50|Day 181|Day 307|Day 1189|5 \+ 5 midpoint/i);
  assert.doesNotMatch(proposalAppSource, /\/collab\//i);
  assert.doesNotMatch(all, /\/collab\//i);
});

test('common 45-day free programme starts on Day 1 and paid choice is separate', () => {
  assert.equal(freeDays, 45);
  assert.match(section('roadmap'), /common 45-day free programme/);
  assert.match(section('roadmap'), /AED 0/);
  assert.match(section('commercial'), /common 45-day free programme carries no service fee, performance fee or fund allocation/);
  assert.match(section('commercial'), /separate written service choice/i);
});

test('monthly fees match the agreed room bands in AED ex-VAT', () => {
  for (const { usd, aed } of monthlyFees) assert.equal(Math.round(usd * 3.6725), aed);
  assert.deepEqual(monthlyFees.map(({ usd }) => usd), [549, 829, 1249, 1749]);
  assert.match(section('commercial'), /AED 2,016 for 1 to 49 rooms; AED 3,045 for 50 to 149 rooms; AED 4,587 for 150 to 300 rooms; AED 6,423 for more than 300 rooms/);
});

test('revenue model separates commission savings (0%), RevOps performance (10%) and the single fund share (10%)', () => {
  assert.match(section('commercial'), /0% of verified commission savings/);
  assert.match(section('commercial'), /uncapped 10% of eligible additional room revenue/);
  assert.match(section('commercial'), /10% of each collected subscription, RevOps-only onboarding and RevOps performance fee/);
  assert.match(section('commercial'), /one-off onboarding fee of half the monthly subscription/);
  assert.match(section('commercial'), /credited against later performance fees/);
  assert.match(section('commercial'), /minimum term of three months/);
  assert.match(section('commercial'), /AED 634\.50/);
  assert.match(section('measurement'), /AED 200,000/);
  assert.match(section('measurement'), /AED 4,000/);
});

test('fund examples use the same cleared-receipt rules as the calculator', () => {
  const allocations = Object.fromEntries(workedCases.map(({ label, scenario }) => [label, calculateScenario(scenario).totalAllocationMinor]));
  assert.equal(allocations['Both fees paid in full'], 63450);
  assert.equal(allocations['RevOps only, onboarding and net fee cleared'], 33000);
  assert.equal(allocations['RevOps only, onboarding cleared and no gain'], 15225);
  const fiveHotels = [
    { ...exampleScenario, revOpsClearedMinor: 50000 },
    { ...exampleScenario, service: 'subscription' },
    ...Array.from({ length: 3 }, () => ({ ...exampleScenario, service: 'free' })),
  ];
  assert.equal(fiveHotels.reduce((sum, hotel) => sum + calculateScenario(hotel).totalAllocationMinor, 0), 65900);
});

test('the baseline never mixes seasons and separates tax/causation boundaries', () => {
  assert.match(section('measurement'), /previous complete month if season and event status match.*same month or event period last year/);
  assert.match(section('measurement'), /November to March.*April and October.*May to September/);
  assert.match(section('measurement'), /Tax receipts alone cannot establish hotel gain, savings or causation/);
});

test('the Department holds the fund and carries out or appoints the independent review', () => {
  assert.match(section('commercial'), /proposed holder is the Department, in a separate account/);
  assert.match(section('commercial'), /12 months of the first allocation.*requires written agreement.*neither InnMetric nor its partners/);
  assert.match(section('verification'), /carry out the independent review through its own team or a government body it names/);
  assert.match(section('verification'), /Can support the performance fee where independent review does not apply/);
  assert.match(section('verification'), /keep the invoice on hold pending review/);
});

test('settlement and disputes preserve the payment and evidence boundaries', () => {
  const measurement = section('measurement');
  assert.match(measurement, /Every three months, calculate the performance fee on cumulative engagement gain/);
  assert.match(measurement, /Negative months offset positive ones/);
  assert.match(measurement, /below 2%.*next reconciliation/);
  assert.match(measurement, /within 15 days.*within 10 working days.*Invoice the undisputed part only/);
});

test('data stays in the UAE with the Department holding what InnMetric does not keep', () => {
  assert.match(section('data'), /Hotel data stays in the UAE/);
  assert.match(section('data'), /held by the Department on its own infrastructure or in a UAE cloud region/);
});

test('the eight questions follow the Department order and link to the supporting sections', () => {
  assert.deepEqual(questions.map(({ target }) => target), ['team', 'commercial', 'measurement', 'commercial', 'implementation', 'team', 'data', 'kpis']);
  assert.match(questions[1].title, /percentage of verified savings/);
  assert.match(questions[1].answer, /^InnMetric takes 0%/);
  assert.match(questions[5].title, /without a financial commitment/);
});

test('six pilot and seven post-pilot KPIs each have a denominator, target and owner', () => {
  const kpis = sections.find(({ id }) => id === 'kpis');
  assert.deepEqual(kpis.tables.map(({ rows }) => rows.length), [6, 7]);
  for (const { rows } of kpis.tables) assert.ok(rows.every((row) => row.length === 5 && row.every(Boolean)));
  assert.match(section('kpis'), /Days 45 and 90/);
  assert.match(section('kpis'), /month 6 in at least half of RevOps hotels/);
  assert.match(section('kpis'), /three-quarters of subscription hotels/);
});

test('the evidence annex links the building blocks without implying combined programme results', () => {
  const implementation = sections.find(({ id }) => id === 'implementation');
  assert.match(implementation.cards[1].bullets[0], /combined programme has not been implemented/);
  const [annex] = implementation.tables;
  assert.equal(annex.rows.length, 11);
  assert.equal(annex.rowLinks.length, annex.rows.length);
  const unlinkedSources = annex.rows.filter((_, i) => !annex.rowLinks[i]).map(([name]) => name);
  assert.deepEqual(unlinkedSources, ['Fáilte Ireland Cost Per Acquisition Report (2016)']);
  assert.ok(annex.rowLinks.every((link) => link === undefined || new URL(link).protocol === 'https:'));
});

test('contacts use the site titles', () => {
  assert.match(section('team'), /Co-founder and Hotel Distribution Lead/);
  assert.match(section('team'), /Co-founder and Product Operations Lead/);
  assert.match(section('team'), /hello@innmetric\.com/);
});

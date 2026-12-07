import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { subscriptionBands } from '../src/proposal/calculator.ts';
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
  assert.doesNotMatch(all, /10% of every fee|AED 634\.50|5 \+ 5 midpoint|two fee-free months|first two months/i);
  assert.doesNotMatch(exhibitsSource, /AED 634\.50|Day 181|Day 307|Day 1189|5 \+ 5 midpoint/i);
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

test('revenue model separates commission savings (0%) from RevOps (10%) and fund shares (10% / 50%)', () => {
  assert.match(section('commercial'), /0% of verified commission savings/);
  assert.match(section('commercial'), /10% of collected subscription fees/);
  assert.match(section('commercial'), /50% of collected RevOps performance fees/);
  assert.match(section('commercial'), /AED 1,954\.50/);
  assert.match(section('measurement'), /AED 200,000/);
  assert.match(section('measurement'), /AED 4,000/);
});

test('the baseline never mixes seasons and separates tax/causation boundaries', () => {
  assert.match(section('measurement'), /same season \(October to April or May to September\)/);
  assert.match(section('measurement'), /A May result is never compared with April/);
  assert.match(section('measurement'), /retrospective tax comparison alone cannot establish causation/i);
});

test('the Department holds the fund and carries out or appoints the independent review', () => {
  assert.match(section('commercial'), /Holder: the Department, in a separate account/);
  assert.match(section('commercial'), /10% of cleared ex-VAT subscription receipts and 50% of cleared ex-VAT RevOps performance fees/);
  assert.match(section('verification'), /carry out the independent review through its own team or a government body it names/);
  assert.match(section('verification'), /Reconciled · review pending/);
});

test('data stays in the UAE with the Department holding what InnMetric does not keep', () => {
  assert.match(section('data'), /Hotel data stays in the UAE/);
  assert.match(section('data'), /held by the Department on its own infrastructure or in a UAE cloud region/);
});

test('all 8 original Q&As and 9 KPIs are preserved', () => {
  assert.equal(questions.length, 8);
  const kpis = sections.find(({ id }) => id === 'kpis');
  assert.equal(kpis.table.rows.length, 9);
});

test('contacts use the site titles', () => {
  assert.match(section('team'), /Co-founder and Hotel Distribution Lead/);
  assert.match(section('team'), /Co-founder and Product Operations Lead/);
  assert.match(section('team'), /hello@innmetric\.com/);
});

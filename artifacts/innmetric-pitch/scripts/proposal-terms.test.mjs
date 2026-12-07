import assert from 'node:assert/strict';
import test from 'node:test';
import { freeDays, monthlyFees, questions, sections } from '../src/proposal/content.ts';

const all = JSON.stringify([sections, questions]);
const section = (id) => JSON.stringify(sections.find((s) => s.id === id));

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

test('each hotel gets 45 free days and pays only after separate acceptance', () => {
  assert.equal(freeDays, 45);
  assert.match(section('commercial'), /first 45 days carry no service fee, no percentage and no fund contribution/);
  assert.match(section('commercial'), /pays only if it signs a separate acceptance/);
  assert.doesNotMatch(all, /two fee-free months|first two months/i);
});

test('monthly fees match the agreed USD prices at the fixed rate', () => {
  for (const { usd, aed } of monthlyFees) assert.equal(Math.round(usd * 3.6725), aed);
  assert.deepEqual(monthlyFees.map(({ usd }) => usd), [549, 829, 1249, 1749]);
  assert.match(section('commercial'), /AED 2,016 for 1 to 49 rooms; AED 3,045 for 50 to 149 rooms; AED 4,587 for 150 to 300 rooms; AED 6,423 for more than 300 rooms/);
});

test('only revenue gain is billed, at 10% with no cap', () => {
  assert.match(section('commercial'), /10% of verified attributable revenue gain/);
  assert.match(section('commercial'), /No cap/);
  assert.doesNotMatch(all, /savings? (?:rate|fee)|verified (?:cost )?savings|AED cap/i);
});

test('the baseline never mixes seasons', () => {
  assert.match(section('measurement'), /same season \(October to April or May to September\)/);
  assert.match(section('measurement'), /A May result is never compared with April/);
});

test('the Department holds the fund and carries out the independent review', () => {
  assert.match(section('commercial'), /Holder: the Department, in a separate account/);
  assert.match(section('commercial'), /10% of cleared subscription receipts and 50% of cleared RevOps performance fees/);
  assert.match(section('verification'), /carry out the independent review through its own team or a government body it names/);
});

test('data stays in the UAE with the Department holding what InnMetric does not keep', () => {
  assert.match(section('data'), /Hotel data stays in the UAE/);
  assert.match(section('data'), /held by the Department on its own infrastructure or in a UAE cloud region/);
});

test('every KPI carries a concrete pilot target', () => {
  const kpis = sections.find(({ id }) => id === 'kpis');
  assert.equal(kpis.table.rows.length, 9);
  for (const row of kpis.table.rows) assert.match(row.at(-1), /\d|every|at least/i);
});

test('contacts use the site titles', () => {
  assert.match(section('team'), /Tunahan Aras, Co-founder and Hotel Distribution Lead/);
  assert.match(section('team'), /Co-founder and Product Operations Lead/);
});

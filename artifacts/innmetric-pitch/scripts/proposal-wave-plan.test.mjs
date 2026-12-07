import assert from 'node:assert/strict';
import test from 'node:test';
import {
  lateJoinerWindow,
  deepWorkCapacity,
  postPilotMilestones,
  programmeDays,
  programmePhases,
} from '../src/proposal/wave-plan.ts';

test('common 45-day programme uses the proposed overlapping workstreams', () => {
  assert.equal(programmeDays, 45);
  assert.equal(deepWorkCapacity, 4);
  assert.deepEqual(
    programmePhases.map((p) => [p.startDay, p.endDay]),
    [[0, 0], [1, 10], [5, 35], [10, 40], [45, 45]],
  );
  assert.equal(lateJoinerWindow(10).phase, 'Initial introductions and first meetings · Short reviews and demos · Permissioned deeper work');
  assert.equal(lateJoinerWindow(44).phase, 'Readout preparation');
});

test('late hotel introduction never resets the 45-day clock or starts paid service automatically', () => {
  const day1 = lateJoinerWindow(1);
  assert.equal(day1.programmeStartDay, 1);
  assert.equal(day1.programmeEndDay, 45);
  assert.equal(day1.remainingFreeDays, 45);
  assert.equal(day1.resetsClock, false);
  assert.equal(day1.autoPaidService, false);

  const day20 = lateJoinerWindow(20);
  assert.equal(day20.joinDay, 20);
  assert.equal(day20.programmeEndDay, 45);
  assert.equal(day20.remainingFreeDays, 26);
  assert.equal(day20.resetsClock, false);
  assert.equal(day20.autoPaidService, false);

  const day45 = lateJoinerWindow(45);
  assert.equal(day45.remainingFreeDays, 1);
  assert.equal(day45.programmeEndDay, 45);

  const afterClose = lateJoinerWindow(46);
  assert.equal(afterClose.remainingFreeDays, 0);
  assert.equal(afterClose.autoPaidService, false);
});

test('post-pilot continuation is kept on a separate conditional timeline', () => {
  assert.ok(postPilotMilestones.length >= 4);
  const text = JSON.stringify(postPilotMilestones);
  assert.match(text, /separate written choice/i);
  assert.match(text, /3 complete post-repair months/i);
  assert.match(text, /95%/);
  assert.match(text, /About four and six months after the pilot/);
  assert.match(text, /every three months on cumulative gain after finance sign-off and any applicable independent review/);
  assert.doesNotMatch(text, /9 to 10 month/);
  assert.doesNotMatch(text, /Day 181|Day 307|Day 1189/);
});

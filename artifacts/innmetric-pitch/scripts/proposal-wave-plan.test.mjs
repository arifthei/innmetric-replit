import assert from 'node:assert/strict';
import test from 'node:test';
import { pilotDefaults, pilotHotels, pilotSchedule, wavePlan } from '../src/proposal/wave-plan.ts';

test('the planning example matches the proposal: 5 + 5 hotels with the second wave at the midpoint', () => {
  assert.equal(pilotHotels, 10);
  const waves = wavePlan(18, 20);
  assert.deepEqual(waves.map(wave => wave.start), [1, 127]);
  assert.deepEqual(waves[0], { number: 1, start: 1, serviceClose: 45, observationEnd: 48, recordsDue: 55 });
  assert.deepEqual(waves[1], { number: 2, start: 127, serviceClose: 171, observationEnd: 174, recordsDue: 181 });
});

test('earlier evidence never brings the 45-day pilot or record cutoff forward', () => {
  for (const spacing of [14, 18, 20]) {
    for (const repair of [11, 17, 20]) {
      for (const wave of wavePlan(spacing, repair)) {
        assert.equal(wave.start, 1 + (wave.number - 1) * spacing * 7);
        assert.equal(wave.serviceClose - wave.start, 44);
        assert.equal(wave.observationEnd - (wave.start + repair - 1), 28);
        assert.equal(wave.recordsDue, 7 + Math.max(wave.serviceClose, wave.observationEnd));
      }
    }
  }
});

test('hotels per wave changes the schedule and keeps a partial final wave', () => {
  assert.deepEqual(wavePlan(18, 20, 4).map(wave => wave.start), [1, 127, 253]);
  const oneByOne = wavePlan(18, 20, 1);
  assert.equal(oneByOne.length, 10);
  assert.equal(oneByOne.at(-1).recordsDue, 1189);
  const singleWave = wavePlan(18, 20, 10);
  assert.equal(singleWave.length, 1);
  assert.equal(singleWave[0].recordsDue, 55);
});

test('pilot planning uses the proposed defaults and calculates the final dates', () => {
  assert.deepEqual(pilotDefaults, {
    reconciliation: 95, liaisonHours: 30, hotelsPerWave: 5, spacingWeeks: 18, repairDay: 20,
  });
  const { waves, serviceClose, recordsDue } = pilotSchedule(pilotDefaults);
  assert.deepEqual({ waves, serviceClose, recordsDue }, { waves: 2, serviceClose: 171, recordsDue: 181 });
});

test('pilot schedule responds to capacity, spacing and repair day', () => {
  assert.equal(pilotSchedule({ ...pilotDefaults, hotelsPerWave: 10 }).waves, 1);
  assert.equal(pilotSchedule({ ...pilotDefaults, spacingWeeks: 20 }).serviceClose, 185);
  assert.equal(pilotSchedule({ ...pilotDefaults, repairDay: 11 }).recordsDue, 178);
});

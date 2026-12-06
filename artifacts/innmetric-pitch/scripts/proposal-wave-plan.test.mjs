import assert from 'node:assert/strict';
import test from 'node:test';
import { pilotDefaults, pilotHotels, pilotSchedule, wavePlan } from '../src/proposal/wave-plan.ts';

test('the planning example matches the proposal: five hotels, staggered over four weeks', () => {
  assert.equal(pilotHotels, 5);
  const waves = wavePlan(4, 20);
  assert.deepEqual(waves.map(wave => wave.start), [1, 29]);
  assert.deepEqual(waves[0], { number: 1, start: 1, serviceClose: 45, observationEnd: 48, recordsDue: 55 });
  assert.deepEqual(waves[1], { number: 2, start: 29, serviceClose: 73, observationEnd: 76, recordsDue: 83 });
});

test('earlier evidence never brings the 45-day pilot or record cutoff forward', () => {
  for (const spacing of [4, 5, 6]) {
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
  assert.deepEqual(wavePlan(4, 20, 2).map(wave => wave.start), [1, 29, 57]);
  const oneByOne = wavePlan(4, 20, 1);
  assert.equal(oneByOne.length, 5);
  assert.equal(oneByOne.at(-1).recordsDue, 167);
  const singleWave = wavePlan(4, 20, 5);
  assert.equal(singleWave.length, 1);
  assert.equal(singleWave[0].recordsDue, 55);
});

test('pilot planning uses the proposed defaults and calculates the final dates', () => {
  assert.deepEqual(pilotDefaults, {
    reconciliation: 95, liaisonHours: 12.5, hotelsPerWave: 3, spacingWeeks: 4, repairDay: 20,
  });
  const { waves, serviceClose, recordsDue } = pilotSchedule(pilotDefaults);
  assert.deepEqual({ waves, serviceClose, recordsDue }, { waves: 2, serviceClose: 73, recordsDue: 83 });
});

test('pilot schedule responds to capacity, spacing and repair day', () => {
  assert.equal(pilotSchedule({ ...pilotDefaults, hotelsPerWave: 5 }).waves, 1);
  assert.equal(pilotSchedule({ ...pilotDefaults, spacingWeeks: 5 }).serviceClose, 80);
  assert.equal(pilotSchedule({ ...pilotDefaults, repairDay: 11 }).recordsDue, 80);
});

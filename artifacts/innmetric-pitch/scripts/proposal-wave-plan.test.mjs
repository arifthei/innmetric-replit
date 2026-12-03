import assert from 'node:assert/strict';
import test from 'node:test';
import { pilotDefaults, pilotSchedule, wavePlan } from '../src/proposal/wave-plan.ts';

test('four waves keep the service, full evidence and record deadlines separate', () => {
  const waves = wavePlan(4, 20);
  assert.deepEqual(waves.map(wave => wave.start), [1, 29, 57, 85]);
  assert.deepEqual(waves[0], { number: 1, start: 1, serviceClose: 45, observationEnd: 48, recordsDue: 55 });
  assert.deepEqual(waves[3], { number: 4, start: 85, serviceClose: 129, observationEnd: 132, recordsDue: 139 });
});

test('earlier evidence never brings the service or record cutoff forward', () => {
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
  const waves = wavePlan(4, 20, 6);
  assert.deepEqual(waves.map(wave => wave.start), [1, 29, 57, 85]);

  const largerWaves = wavePlan(4, 20, 7);
  assert.deepEqual(largerWaves.map(wave => wave.start), [1, 29, 57]);
  assert.equal(largerWaves.at(-1).serviceClose, 101);
  assert.equal(largerWaves.at(-1).recordsDue, 111);

  const singleWave = wavePlan(4, 20, 20);
  assert.equal(singleWave.length, 1);
  assert.equal(singleWave[0].recordsDue, 55);
});

test('pilot planning uses the proposed defaults and calculates the final dates', () => {
  assert.deepEqual(pilotDefaults, {
    reconciliation: 90, founderHours: 50, liaisonHours: 12.5, hotelsPerWave: 5, spacingWeeks: 4, repairDay: 20,
  });
  const { waves, serviceClose, recordsDue } = pilotSchedule(pilotDefaults);
  assert.deepEqual({ waves, serviceClose, recordsDue }, { waves: 4, serviceClose: 129, recordsDue: 139 });
});

test('pilot schedule responds to capacity, spacing and repair day', () => {
  const partialWave = pilotSchedule({ ...pilotDefaults, hotelsPerWave: 6 });
  assert.equal(partialWave.waves, 4);
  const largerWaves = pilotSchedule({ ...pilotDefaults, hotelsPerWave: 10 });
  assert.equal(largerWaves.waves, 2);
  assert.equal(largerWaves.serviceClose, 73);
  assert.equal(largerWaves.recordsDue, 83);
  assert.equal(pilotSchedule({ ...pilotDefaults, spacingWeeks: 5 }).serviceClose, 150);
  assert.equal(pilotSchedule({ ...pilotDefaults, repairDay: 11 }).recordsDue, 136);
});

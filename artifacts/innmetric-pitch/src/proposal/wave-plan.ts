export const waveSize = 5;
export const waveCount = 4;
export const serviceDays = 45;
export const postRepairDays = 28;
export const pilotHotelTarget = waveSize * waveCount;

export const pilotDefaults = {
  reconciliation: 90,
  founderHours: 50,
  liaisonHours: 12.5,
  hotelsPerWave: waveSize,
  spacingWeeks: 4,
  repairDay: 20,
};

export function pilotSchedule({ hotelsPerWave, spacingWeeks, repairDay }: Pick<typeof pilotDefaults, 'hotelsPerWave' | 'spacingWeeks' | 'repairDay'>) {
  const waves = wavePlan(spacingWeeks, repairDay, Math.ceil(pilotHotelTarget / hotelsPerWave));
  const { serviceClose, recordsDue } = waves[waves.length - 1];
  return { waves: waves.length, serviceClose, recordsDue };
}

// Programme Day 1 is the first signature. A repair day is excluded from full observation days.
export function wavePlan(spacingWeeks: number, repairDay: number, count = waveCount) {
  return Array.from({ length: count }, (_, index) => {
    const start = 1 + index * spacingWeeks * 7;
    const serviceClose = start + serviceDays - 1;
    const observationEnd = start + repairDay - 1 + postRepairDays;
    const recordsDue = Math.max(serviceClose, observationEnd) + 7;
    return { number: index + 1, start, serviceClose, observationEnd, recordsDue };
  });
}

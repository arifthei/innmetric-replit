export const pilotHotels = 20;
export const proposedWaveSize = 5;
export const serviceDays = 45;
export const postRepairDays = 28;
export const pilotDefaults = {
  reconciliation: 90,
  founderHours: 50,
  liaisonHours: 12.5,
  hotelsPerWave: proposedWaveSize,
  spacingWeeks: 4,
  repairDay: 20,
};

export function pilotSchedule({ hotelsPerWave, spacingWeeks, repairDay }: Pick<typeof pilotDefaults, 'hotelsPerWave' | 'spacingWeeks' | 'repairDay'>) {
  const rows = wavePlan(spacingWeeks, repairDay, hotelsPerWave);
  const { serviceClose, recordsDue } = rows[rows.length - 1];
  return { rows, waves: rows.length, serviceClose, recordsDue };
}

// Programme Day 1 is the first signature. A repair day is excluded from full observation days.
export function wavePlan(spacingWeeks: number, repairDay: number, hotelsPerWave = proposedWaveSize) {
  const waveCount = Math.ceil(pilotHotels / hotelsPerWave);
  return Array.from({ length: waveCount }, (_, index) => {
    const start = 1 + index * spacingWeeks * 7;
    const serviceClose = start + serviceDays - 1;
    const observationEnd = start + repairDay - 1 + postRepairDays;
    const recordsDue = Math.max(serviceClose, observationEnd) + 7;
    return { number: index + 1, start, serviceClose, observationEnd, recordsDue };
  });
}

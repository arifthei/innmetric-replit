export const pilotHotels = 20;
export const proposedWaveSize = 5;
export const serviceDays = 45;
export const postRepairDays = 28;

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

export const scenarios = ["comparable", "indicative", "verify_only"] as const;
export type MeasurementScenario = (typeof scenarios)[number];

const day = 86_400_000;
export const comparableDays = 28;

export function afterDays(at: string, days: number) {
  return new Date(Date.parse(at) + days * day).toISOString();
}

export function fullDaysBetween(from: string, to: string) {
  return Math.floor((Date.parse(to) - Date.parse(from)) / day);
}

export function measurementWindow(
  scenario: MeasurementScenario,
  repairs: readonly { appliedAt: string }[],
  pilotStartsAt?: string,
) {
  const latestRepair = repairs.reduce(
    (latest, { appliedAt }) => (appliedAt > latest ? appliedAt : latest),
    "",
  );
  if (scenario === "verify_only") {
    const startsAt = latestRepair || pilotStartsAt;
    if (!startsAt) return null;
    return {
      startsAt,
      endsAt: afterDays(startsAt, 13),
    };
  }
  if (!latestRepair) return null;
  return {
    startsAt: latestRepair,
    endsAt: afterDays(
      latestRepair,
      scenario === "indicative" ? 4 : comparableDays,
    ),
  };
}

export function postPeriodIsAvailable(endsAt: string, at: string) {
  return Date.parse(at) >= Date.parse(endsAt);
}

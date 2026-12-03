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
) {
  const latestRepair = repairs.reduce(
    (latest, { appliedAt }) => (appliedAt > latest ? appliedAt : latest),
    "",
  );
  if (scenario === "verify_only") {
    return {
      startsAt: "2026-12-02T00:00:00.000Z",
      endsAt: "2026-12-15T00:00:00.000Z",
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

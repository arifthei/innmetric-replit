export const scenarios = ["comparable", "indicative", "verify_only"] as const;
export type MeasurementScenario = (typeof scenarios)[number];

export function postPeriodThrough(scenario: MeasurementScenario) {
  return scenario === "indicative" ? "2026-12-05" : "2026-12-15";
}

export function postPeriodIsAvailable(through: string, at: string) {
  return at.slice(0, 10) >= through;
}

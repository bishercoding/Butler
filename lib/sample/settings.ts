import type { Settings } from "../data/types.ts";

export const sampleSettings: Settings = {
  // Sample prices only. The owner has not chosen real prices yet.
  dayPriceFils: 25_000,
  weekPriceFils: 130_000,
  overtimeHourFils: 4_000,
  pricesAreSamples: true,

  startTimes: ["08:00", "09:00", "10:00", "11:00", "12:00"],
  maxDaysAhead: 60,
  minHoursBeforeStart: 12,
  freeCancelHours: 24,
  holdMinutes: 15,
  demoMode: true,
  // No made-up numbers here: they could belong to a real person.
  officePhone: null,
};

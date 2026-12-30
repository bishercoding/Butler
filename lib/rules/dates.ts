import type { IsoDate } from "../data/types.ts";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

// Kuwait is always 3 hours ahead of UTC. It has no summer time.
const KUWAIT_OFFSET = 3 * HOUR;

/** The calendar day in Kuwait at a given moment. */
export function kuwaitDate(moment: Date): IsoDate {
  return new Date(moment.getTime() + KUWAIT_OFFSET).toISOString().slice(0, 10);
}

/** The exact moment of a Kuwait date and time, such as "2027-01-10" and "09:00". */
export function kuwaitMoment(date: IsoDate, time: string): Date {
  return new Date(`${date}T${time}:00+03:00`);
}

export function isRealDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(date);
}

export function addDays(date: IsoDate, days: number): IsoDate {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY).toISOString().slice(0, 10);
}

export function hoursBetween(from: Date, to: Date): number {
  return (to.getTime() - from.getTime()) / HOUR;
}

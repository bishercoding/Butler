import type { BlockedDate, BookingDay, BookingType, IsoDate, Settings } from "../data/types.ts";
import { addDays, hoursBetween, isRealDate, kuwaitDate, kuwaitMoment } from "./dates.ts";

export const MAX_WORK_DAYS_IN_A_ROW = 6;
export const HOURS_PER_DAY = 8;

/** The calendar days a booking uses. A week is 6 work days, then a rest day. */
export function bookingDays(butlerId: string, type: BookingType, start: IsoDate): BookingDay[] {
  if (type === "day") return [{ butlerId, date: start, kind: "work" }];
  return Array.from({ length: MAX_WORK_DAYS_IN_A_ROW + 1 }, (_, index) => ({
    butlerId,
    date: addDays(start, index),
    kind: index < MAX_WORK_DAYS_IN_A_ROW ? "work" : "rest",
  }));
}

export type RefusalReason =
  | "invalid-date"
  | "invalid-time"
  | "too-soon"
  | "too-far-ahead"
  | "already-booked"
  | "rest-day"
  | "butler-away"
  | "too-many-days-in-a-row";

export type Availability = { ok: true } | { ok: false; reason: RefusalReason };

export type BookingRequest = {
  butlerId: string;
  type: BookingType;
  start: IsoDate;
  time: string;
};

export type Calendar = { days: BookingDay[]; blocked: BlockedDate[] };

/** Checks every booking rule. `calendar` may contain other butlers' days too. */
export function checkAvailability(
  request: BookingRequest,
  calendar: Calendar,
  settings: Settings,
  now: Date,
): Availability {
  const refuse = (reason: RefusalReason): Availability => ({ ok: false, reason });
  const { butlerId, type, start, time } = request;

  if (!isRealDate(start)) return refuse("invalid-date");
  if (!settings.startTimes.includes(time)) return refuse("invalid-time");
  if (hoursBetween(now, kuwaitMoment(start, time)) < settings.minHoursBeforeStart) {
    return refuse("too-soon");
  }
  if (start > addDays(kuwaitDate(now), settings.maxDaysAhead)) return refuse("too-far-ahead");

  const taken = new Map(
    calendar.days.filter((day) => day.butlerId === butlerId).map((day) => [day.date, day.kind]),
  );
  const away = new Set(
    calendar.blocked.filter((day) => day.butlerId === butlerId).map((day) => day.date),
  );

  const requested = bookingDays(butlerId, type, start);
  for (const day of requested) {
    const existing = taken.get(day.date);
    if (existing === "work") return refuse("already-booked");
    // The new rest day may fall on a day the butler is already off.
    if (day.kind === "rest") continue;
    if (existing === "rest") return refuse("rest-day");
    if (away.has(day.date)) return refuse("butler-away");
  }

  // Count the work days that touch this booking on both sides.
  const isWorkDay = (date: IsoDate) => taken.get(date) === "work";
  const workDays = requested.filter((day) => day.kind === "work");
  let inARow = workDays.length;
  for (let date = addDays(start, -1); isWorkDay(date); date = addDays(date, -1)) inARow++;
  for (
    let date = addDays(workDays[workDays.length - 1].date, 1);
    isWorkDay(date);
    date = addDays(date, 1)
  ) {
    inARow++;
  }
  if (inARow > MAX_WORK_DAYS_IN_A_ROW) return refuse("too-many-days-in-a-row");

  return { ok: true };
}

/** Cancelling is free up to and including the limit (24 hours before the start). */
export function canCancelForFree(
  start: IsoDate,
  time: string,
  freeCancelHours: number,
  now: Date,
): boolean {
  return hoursBetween(now, kuwaitMoment(start, time)) >= freeCancelHours;
}

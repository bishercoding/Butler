import type { BlockedDate, Booking, IsoDate } from "../data/types.ts";
import { HOURS_PER_DAY } from "./booking.ts";
import { kuwaitMoment } from "./dates.ts";
import { workDays } from "./my-bookings.ts";

export const MAX_OVERTIME_HOURS = 2;

const isActive = (booking: Booking) => booking.status === "confirmed" || booking.status === "needs-choice";

/** The bookings with a visit on this date, earliest first. */
export function visitsOn(bookings: Booking[], date: IsoDate): Booking[] {
  return bookings
    .filter((booking) => isActive(booking) && workDays(booking).includes(date))
    .sort((a, b) => a.time.localeCompare(b.time));
}

/** Work days whose 8 hours are over, so extra hours can be added. */
export function endedWorkDays(booking: Booking, now: number): IsoDate[] {
  if (!isActive(booking)) return [];
  const hours = HOURS_PER_DAY * 60 * 60 * 1000;
  return workDays(booking).filter((date) => kuwaitMoment(date, booking.time).getTime() + hours <= now);
}

/** The total extra hours of a booking and their price. */
export function overtimeTotal({ overtime }: Booking): { hours: number; priceFils: number } {
  return {
    hours: overtime.reduce((sum, item) => sum + item.hours, 0),
    priceFils: overtime.reduce((sum, item) => sum + item.priceFils, 0),
  };
}

export type CalendarCell =
  | { kind: "free" | "held" | "rest" | "away" }
  | { kind: "booked"; id: string; number: string };

/** What one butler does on each date. */
export function calendarRow(
  butlerId: string,
  dates: IsoDate[],
  bookings: Booking[],
  daysOff: BlockedDate[],
): CalendarCell[] {
  const cells = new Map<IsoDate, CalendarCell>();
  for (const day of daysOff) if (day.butlerId === butlerId) cells.set(day.date, { kind: "away" });
  for (const { id, number, status, days } of bookings) {
    for (const day of days) {
      if (day.butlerId !== butlerId) continue;
      const work: CalendarCell = status === "held" ? { kind: "held" } : { kind: "booked", id, number };
      cells.set(day.date, day.kind === "work" ? work : { kind: "rest" });
    }
  }
  return dates.map((date) => cells.get(date) ?? { kind: "free" });
}

/** Finds bookings by number, customer name or phone. */
export function searchBookings(bookings: Booking[], text: string): Booking[] {
  const wanted = text.trim().toLowerCase();
  return bookings.filter(({ number, customerName, customerPhone }) =>
    [number, customerName, customerPhone].some((value) => value.toLowerCase().includes(wanted)),
  );
}

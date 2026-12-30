import type { Booking, BookingState, IsoDate, Overtime, Settings } from "../data/types.ts";
import { bookingDays, type Calendar, HOURS_PER_DAY } from "./booking.ts";
import { kuwaitMoment } from "./dates.ts";

export const MAX_OVERTIME_HOURS = 2;

export function workDays({ butlerId, type, start }: Booking): IsoDate[] {
  return bookingDays(butlerId, type, start).flatMap((day) => (day.kind === "work" ? [day.date] : []));
}

/** The bookings with a visit on this date, earliest first. */
export function visitsOn(bookings: Booking[], date: IsoDate): Booking[] {
  return bookings
    .filter((booking) => workDays(booking).includes(date))
    .sort((a, b) => a.time.localeCompare(b.time));
}

/** Work days whose 8 hours are over, so extra hours can be added. */
export function endedWorkDays(booking: Booking, now: number): IsoDate[] {
  const hours = HOURS_PER_DAY * 60 * 60 * 1000;
  return workDays(booking).filter((date) => kuwaitMoment(date, booking.time).getTime() + hours <= now);
}

export type OvertimeEntry = Pick<Overtime, "bookingNumber" | "date" | "hours">;
export type OvertimeProblem = "wrong-day" | "wrong-hours" | "too-many-hours";
type OvertimeResult = { ok: true; state: BookingState } | { ok: false; reason: OvertimeProblem };

/** Saves the extra hours of one day. It replaces what was there, and 0 removes it. */
export function recordOvertime(
  state: BookingState,
  { bookingNumber, date, hours }: OvertimeEntry,
  settings: Settings,
  now: number,
): OvertimeResult {
  const booking = state.bookings.find((item) => item.number === bookingNumber);
  if (!booking || !endedWorkDays(booking, now).includes(date)) return { ok: false, reason: "wrong-day" };
  if (!Number.isInteger(hours) || hours < 0) return { ok: false, reason: "wrong-hours" };
  if (hours > MAX_OVERTIME_HOURS) return { ok: false, reason: "too-many-hours" };

  const others = state.overtime.filter((item) => item.bookingNumber !== bookingNumber || item.date !== date);
  const entry = { bookingNumber, date, hours, priceFils: hours * settings.overtimeHourFils };
  return { ok: true, state: { ...state, overtime: hours === 0 ? others : [...others, entry] } };
}

/** All extra hours of one booking, in date order. */
export function overtimeOf(state: BookingState, bookingNumber: string) {
  const entries = state.overtime
    .filter((item) => item.bookingNumber === bookingNumber)
    .sort((a, b) => a.date.localeCompare(b.date));
  return {
    entries,
    hours: entries.reduce((sum, item) => sum + item.hours, 0),
    priceFils: entries.reduce((sum, item) => sum + item.priceFils, 0),
  };
}

export type CalendarCell =
  | { kind: "free" | "held" | "rest" | "away" | "sample" }
  | { kind: "booked"; number: string };

/** What one butler does on each date. Sample bookings have no details to open. */
export function calendarRow(
  butlerId: string,
  dates: IsoDate[],
  state: BookingState,
  sample: Calendar,
  now: number,
): CalendarCell[] {
  const cells = new Map<IsoDate, CalendarCell>();
  for (const day of sample.blocked) {
    if (day.butlerId === butlerId) cells.set(day.date, { kind: "away" });
  }
  for (const day of sample.days) {
    if (day.butlerId === butlerId) cells.set(day.date, { kind: day.kind === "work" ? "sample" : "rest" });
  }
  for (const hold of state.holds) {
    if (hold.butlerId !== butlerId || hold.endsAt <= now) continue;
    for (const day of bookingDays(butlerId, hold.type, hold.start)) {
      cells.set(day.date, { kind: day.kind === "work" ? "held" : "rest" });
    }
  }
  for (const booking of state.bookings) {
    if (booking.butlerId !== butlerId) continue;
    for (const day of bookingDays(butlerId, booking.type, booking.start)) {
      cells.set(day.date, day.kind === "work" ? { kind: "booked", number: booking.number } : { kind: "rest" });
    }
  }
  return dates.map((date) => cells.get(date) ?? { kind: "free" });
}

/** Finds bookings by number, customer name or phone. */
export function searchBookings(bookings: Booking[], text: string): Booking[] {
  const wanted = text.trim().toLowerCase();
  return bookings.filter(({ number, customerName, customerPhone }) =>
    [number, customerName ?? "", customerPhone].some((value) => value.toLowerCase().includes(wanted)),
  );
}

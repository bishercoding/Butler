import type { Booking, BookingDay, BookingDraft, IsoDate } from "../data/types.ts";
import { bookingDays, HOURS_PER_DAY } from "./booking.ts";
import { addDays, kuwaitMoment } from "./dates.ts";
import { emptyDraft } from "./draft.ts";

const HOUR = 60 * 60 * 1000;
const MESSAGE_HOURS_AFTER_END = 24;
const REVIEW_DAYS_AFTER_END = 14;

type Times = Pick<Booking, "butlerId" | "type" | "start" | "time" | "days" | "status">;

/** The days of a booking. A cancelled booking has none left, so show what it was. */
export function daysOf({ days, butlerId, type, start }: Times): BookingDay[] {
  return days.length > 0 ? days : bookingDays(butlerId, type, start);
}

export function workDays(booking: Times): IsoDate[] {
  return daysOf(booking).flatMap((day) => (day.kind === "work" ? [day.date] : []));
}

/** Work days as ranges. There can be two if some days moved to other dates. */
export function workRanges(booking: Times): { from: IsoDate; to: IsoDate }[] {
  const ranges: { from: IsoDate; to: IsoDate }[] = [];
  for (const date of workDays(booking)) {
    const last = ranges.at(-1);
    if (last && addDays(last.to, 1) === date) last.to = date;
    else ranges.push({ from: date, to: date });
  }
  return ranges;
}

export function bookingStart({ start, time }: Pick<Booking, "start" | "time">): number {
  return kuwaitMoment(start, time).getTime();
}

/** The moment the last work day ends. */
export function bookingEnd(booking: Times): number {
  return kuwaitMoment(workDays(booking).at(-1)!, booking.time).getTime() + HOURS_PER_DAY * HOUR;
}

export type BookingPhase = "coming" | "running" | "finished" | "needs-choice" | "cancelled" | "cancelled-late" | "held";

export function bookingPhase(booking: Times, now: number): BookingPhase {
  if (booking.status !== "confirmed") return booking.status;
  if (now >= bookingEnd(booking)) return "finished";
  return now >= bookingStart(booking) ? "running" : "coming";
}

const isOver = (phase: BookingPhase) => phase === "finished" || phase.startsWith("cancelled");

/** Customers can message the butler until 24 hours after the end. */
export function canMessage(booking: Times, now: number): boolean {
  return !booking.status.startsWith("cancelled") && now < bookingEnd(booking) + MESSAGE_HOURS_AFTER_END * HOUR;
}

/** What cancelling costs now, or null if it is not possible any more. */
export function cancelTerms(booking: Times & Pick<Booking, "freeCancelHours">, now: number): "free" | "late" | null {
  if (booking.status !== "confirmed" || now >= bookingStart(booking)) return null;
  return bookingStart(booking) - now >= booking.freeCancelHours * HOUR ? "free" : "late";
}

export function canReview(booking: Times & Pick<Booking, "stars">, now: number): boolean {
  const end = bookingEnd(booking);
  return (
    bookingPhase(booking, now) === "finished" &&
    booking.stars === null &&
    now <= end + REVIEW_DAYS_AFTER_END * 24 * HOUR
  );
}

/** Coming bookings start with the nearest. Finished ones start with the latest. */
export function sortBookings(bookings: Booking[], now: number): { coming: Booking[]; past: Booking[] } {
  const byEnd = [...bookings].sort((a, b) => bookingEnd(a) - bookingEnd(b));
  const over = (booking: Booking) => isOver(bookingPhase(booking, now));
  return { coming: byEnd.filter((item) => !over(item)), past: byEnd.filter(over).reverse() };
}

/** Answers for the same help again. The dates and rules are asked again. */
export function draftFromBooking({ time, taskIds, notes, address }: Booking): BookingDraft {
  return { ...emptyDraft, time, taskIds, notes, address: address ?? emptyDraft.address };
}

/** Opens WhatsApp with a message. Without a number, the person chooses who to send it to. */
export function whatsAppLink(phone: string | null, message: string): string {
  return `https://wa.me/${phone ? `965${phone}` : ""}?text=${encodeURIComponent(message)}`;
}

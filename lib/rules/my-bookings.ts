import type { Booking, BookingDraft } from "../data/types.ts";
import { bookingDays, HOURS_PER_DAY } from "./booking.ts";
import { kuwaitMoment } from "./dates.ts";
import { emptyDraft } from "./draft.ts";

const HOUR = 60 * 60 * 1000;
const MESSAGE_HOURS_AFTER_END = 24;

type Times = Pick<Booking, "butlerId" | "type" | "start" | "time">;

/** The moment the last work day ends. */
export function bookingEnd({ butlerId, type, start, time }: Times): number {
  const lastDay = bookingDays(butlerId, type, start).findLast((day) => day.kind === "work")!;
  return kuwaitMoment(lastDay.date, time).getTime() + HOURS_PER_DAY * HOUR;
}

export type BookingPhase = "coming" | "running" | "finished";

export function bookingPhase(booking: Times, now: number): BookingPhase {
  if (now >= bookingEnd(booking)) return "finished";
  return now >= kuwaitMoment(booking.start, booking.time).getTime() ? "running" : "coming";
}

/** Customers can message the butler until 24 hours after the end. */
export function canMessage(booking: Times, now: number): boolean {
  return now < bookingEnd(booking) + MESSAGE_HOURS_AFTER_END * HOUR;
}

/** Coming bookings start with the nearest. Finished ones start with the latest. */
export function sortBookings(bookings: Booking[], now: number): { coming: Booking[]; past: Booking[] } {
  const byEnd = [...bookings].sort((a, b) => bookingEnd(a) - bookingEnd(b));
  const isPast = (booking: Booking) => bookingPhase(booking, now) === "finished";
  return { coming: byEnd.filter((item) => !isPast(item)), past: byEnd.filter(isPast).reverse() };
}

/** Answers for the same help again. The dates and rules are asked again. */
export function draftFromBooking({ time, taskIds, notes, address }: Booking): BookingDraft {
  return { ...emptyDraft, time, taskIds, notes, address };
}

/** Opens WhatsApp with a message. Without a number, the person chooses who to send it to. */
export function whatsAppLink(phone: string | null, message: string): string {
  return `https://wa.me/${phone ? `965${phone}` : ""}?text=${encodeURIComponent(message)}`;
}

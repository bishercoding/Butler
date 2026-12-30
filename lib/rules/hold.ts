import type { Booking, BookingDay, BookingState, BookingType, Hold, IsoDate, Settings } from "../data/types.ts";
import { bookingDays, type BookingRequest, type Calendar, checkAvailability } from "./booking.ts";
import { bookingPriceFils } from "./money.ts";

export const noBookings: BookingState = { holds: [], bookings: [], overtime: [] };

type Dates = { butlerId: string; type: BookingType; start: IsoDate };

const sameDates = (a: Dates, b: Dates) =>
  a.butlerId === b.butlerId && a.type === b.type && a.start === b.start;

/** This holder's hold on these dates, also if it has ended. */
export function findHold(state: BookingState, holder: string, dates: Dates): Hold | undefined {
  return state.holds.find((hold) => hold.holder === holder && sameDates(hold, dates));
}

/** Days used by bookings and running holds. Leaves out one holder's own holds. */
export function busyDays(state: BookingState, now: number, exceptHolder?: string): BookingDay[] {
  const holds = state.holds.filter((hold) => hold.endsAt > now && hold.holder !== exceptHolder);
  return [...holds, ...state.bookings].flatMap(({ butlerId, type, start }) => bookingDays(butlerId, type, start));
}

/** The office calendar together with other people's holds and bookings. */
export function calendarFor(holder: string, state: BookingState, calendar: Calendar, now: number): Calendar {
  return { ...calendar, days: [...calendar.days, ...busyDays(state, now, holder)] };
}

type Context = { holder: string; calendar: Calendar; settings: Settings; now: number };

/** Holds the dates, or returns null if they are not free. A running hold keeps its end time. */
export function placeHold(
  state: BookingState,
  request: BookingRequest,
  { holder, calendar, settings, now }: Context,
): BookingState | null {
  const existing = findHold(state, holder, request);
  if (existing && existing.endsAt > now) return state;

  const all = calendarFor(holder, state, calendar, now);
  if (!checkAvailability(request, all, settings, new Date(now)).ok) return null;

  const { butlerId, type, start } = request;
  const hold = { butlerId, type, start, holder, heldAt: now, endsAt: now + settings.holdMinutes * 60_000 };
  // One person holds one set of dates at a time. Holds that have ended are cleaned up.
  const others = state.holds.filter((item) => item.holder !== holder && item.endsAt > now);
  return { ...state, holds: [...others, hold] };
}

export function releaseHolds(state: BookingState, holder: string): BookingState {
  return { ...state, holds: state.holds.filter((hold) => hold.holder !== holder) };
}

export type BookingDetails = Pick<
  Booking,
  "number" | "customerName" | "customerPhone" | "butlerId" | "type" | "start" | "time" | "taskIds" | "notes" | "address"
>;

/** Turns a running hold into a booking, or returns null if that is no longer possible. */
export function confirmHold(
  state: BookingState,
  details: BookingDetails,
  { holder, calendar, settings, now }: Context,
): BookingState | null {
  const hold = findHold(state, holder, details);
  if (!hold || hold.endsAt <= now) return null;

  // Check for other bookings again. The 12-hour rule counts from when the hold began.
  const all = calendarFor(holder, state, calendar, now);
  if (!checkAvailability(details, all, settings, new Date(hold.heldAt)).ok) return null;

  const booking: Booking = {
    ...details,
    status: "confirmed",
    payment: "not-collected",
    priceFils: bookingPriceFils(details.type, settings),
    freeCancelHours: settings.freeCancelHours,
    bookedAt: now,
  };
  return { ...releaseHolds(state, holder), bookings: [...state.bookings, booking] };
}

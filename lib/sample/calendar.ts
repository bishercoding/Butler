import type { BlockedDate, BookingDay, BookingType, IsoDate } from "../data/types.ts";
import { bookingDays } from "../rules/booking.ts";
import { addDays } from "../rules/dates.ts";

// Days are counted from today, so the demo always has some busy dates.
const bookings: { butlerId: string; type: BookingType; inDays: number }[] = [
  { butlerId: "yousef", type: "day", inDays: 2 },
  { butlerId: "yousef", type: "week", inDays: 9 },
  { butlerId: "mariam", type: "day", inDays: 3 },
  { butlerId: "mariam", type: "day", inDays: 4 },
  { butlerId: "daniel", type: "week", inDays: 1 },
  { butlerId: "priya", type: "day", inDays: 6 },
  { butlerId: "imran", type: "week", inDays: 14 },
  { butlerId: "grace", type: "day", inDays: 2 },
  { butlerId: "khaled", type: "week", inDays: 4 },
];

const away = [
  { butlerId: "priya", inDays: 10 },
  { butlerId: "priya", inDays: 11 },
  { butlerId: "noura", inDays: 5 },
];

export function sampleBookingDays(today: IsoDate): BookingDay[] {
  return bookings.flatMap(({ butlerId, type, inDays }) =>
    bookingDays(butlerId, type, addDays(today, inDays)),
  );
}

export function sampleBlockedDates(today: IsoDate): BlockedDate[] {
  return away.map(({ butlerId, inDays }) => ({ butlerId, date: addDays(today, inDays) }));
}

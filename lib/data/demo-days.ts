import { bookingDays } from "../rules/booking.ts";
import { addDays, isRealDate } from "../rules/dates.ts";
import type { BookingDay, BookingState, IsoDate } from "./types.ts";

// The server works out free dates, but demo bookings are saved in the browser.
// This cookie tells the server which dates they use. It holds no names, tasks or
// addresses. Removed in Part 2.
export const DAYS_COOKIE = "butler-demo-days";

/** Example: "khaled_w_2027-01-10_0". The last part is when a hold ends, or 0. */
export function encodeDays({ holds, bookings }: BookingState, today: IsoDate): string {
  return [...holds, ...bookings.map((booking) => ({ ...booking, endsAt: 0 }))]
    .filter(({ start }) => addDays(start, 7) >= today)
    .map(({ butlerId, type, start, endsAt }) => [butlerId, type === "week" ? "w" : "d", start, endsAt].join("_"))
    .join(".");
}

/** Reads the cookie. Parts that make no sense are ignored. */
export function decodeDays(text: string | undefined, now: number): BookingDay[] {
  return (text ?? "").split(".").slice(0, 200).flatMap((part) => {
    const [butlerId, type, start, endsAt] = part.split("_");
    if (!butlerId || !["w", "d"].includes(type) || !isRealDate(start ?? "")) return [];
    if (endsAt !== "0" && !(Number(endsAt) > now)) return [];
    return bookingDays(butlerId, type === "w" ? "week" : "day", start);
  });
}

import type { Booking } from "../data/types.ts";
import { bookingDays } from "./booking.ts";

/** A booking for the tests. */
export function makeBooking(part: Partial<Booking> = {}): Booking {
  const booking: Booking = {
    id: "1", number: "BTL-000001", customerName: "Sara", customerPhone: "50001234", butlerId: "a", type: "day",
    start: "2027-01-10", time: "09:00", taskIds: ["home"], notes: "Rice",
    address: { governorate: "hawalli", area: "Test", block: "1", street: "1", building: "1", directions: "" },
    status: "confirmed", payment: "not-collected", priceFils: 25_000, freeCancelHours: 24, days: [], overtime: [],
    absentFrom: null, butlerPhone: null, stars: null, ...part,
  };
  return { ...booking, days: part.days ?? bookingDays(booking.butlerId, booking.type, booking.start) };
}

import assert from "node:assert/strict";
import { test } from "node:test";
import type { Booking } from "../data/types.ts";
import { kuwaitMoment } from "./dates.ts";
import { emptyDraft, firstOpenStep, fitDraft } from "./draft.ts";
import { bookingPhase, canMessage, draftFromBooking, sortBookings, whatsAppLink } from "./my-bookings.ts";

const at = (date: string, time: string) => kuwaitMoment(date, time).getTime();
const day: Booking = {
  number: "BTL-1", customerName: "Test", customerPhone: "50001234", butlerId: "a", type: "day", start: "2027-01-10", time: "09:00",
  taskIds: ["home"], notes: "Rice",
  address: { governorate: "hawalli", area: "Test", block: "1", street: "1", building: "1", directions: "" },
  status: "confirmed", payment: "not-collected", priceFils: 1, freeCancelHours: 24, bookedAt: 0,
};
const week: Booking = { ...day, number: "BTL-2", type: "week" };

test("a booking is coming, running, then finished", () => {
  assert.equal(bookingPhase(day, at("2027-01-10", "08:59")), "coming");
  assert.equal(bookingPhase(day, at("2027-01-10", "09:00")), "running");
  assert.equal(bookingPhase(day, at("2027-01-10", "16:59")), "running");
  assert.equal(bookingPhase(day, at("2027-01-10", "17:00")), "finished");
});

test("a week finishes on its 6th work day, not on the rest day", () => {
  assert.equal(bookingPhase(week, at("2027-01-15", "16:59")), "running");
  assert.equal(bookingPhase(week, at("2027-01-15", "17:00")), "finished");
});

test("messages close 24 hours after the end", () => {
  assert.equal(canMessage(day, at("2027-01-11", "16:59")), true);
  assert.equal(canMessage(day, at("2027-01-11", "17:00")), false);
});

test("the nearest booking comes first, and the latest finished one", () => {
  const make = (number: string, start: string) => ({ ...day, number, start });
  const all = [make("d", "2027-01-20"), make("a", "2027-01-01"), make("c", "2027-01-12"), make("b", "2027-01-05")];
  const { coming, past } = sortBookings(all, at("2027-01-10", "12:00"));
  assert.deepEqual(coming.map((item) => item.number), ["c", "d"]);
  assert.deepEqual(past.map((item) => item.number), ["b", "a"]);
});

test("book again keeps the answers, and only the rules are left", () => {
  const options = { bookingKey: "new", times: ["09:00"], taskIds: ["home" as const] };
  const draft = fitDraft(draftFromBooking(day), options);
  assert.deepEqual([draft.time, draft.taskIds, draft.notes, draft.address], [day.time, day.taskIds, day.notes, day.address]);
  assert.equal(firstOpenStep(draft), 3);
  // If the old start time is closed, the customer chooses a new one first.
  assert.equal(firstOpenStep(fitDraft(draftFromBooking(day), { ...options, times: ["12:00"] })), 0);
  assert.equal(firstOpenStep(emptyDraft), 0);
  // It never goes straight to the summary, because that would hold the dates.
  assert.equal(firstOpenStep({ ...draft, adultAtHome: true, noBannedTasks: true }), 3);
});

test("the WhatsApp link has the message, and no number until there is one", () => {
  assert.equal(whatsAppLink(null, "Booking BTL-1 & more"), "https://wa.me/?text=Booking%20BTL-1%20%26%20more");
  assert.equal(whatsAppLink("50001234", "Hi"), "https://wa.me/96550001234?text=Hi");
});

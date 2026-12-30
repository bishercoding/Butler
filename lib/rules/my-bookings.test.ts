import assert from "node:assert/strict";
import { test } from "node:test";
import { kuwaitMoment } from "./dates.ts";
import { emptyDraft, firstOpenStep, fitDraft } from "./draft.ts";
import {
  bookingPhase, cancelTerms, canMessage, canReview, draftFromBooking, sortBookings, whatsAppLink, workRanges,
} from "./my-bookings.ts";
import { makeBooking } from "./sample-booking.ts";

const at = (date: string, time: string) => kuwaitMoment(date, time).getTime();
const day = makeBooking();
const week = makeBooking({ type: "week" });

test("a booking is coming, running, then finished", () => {
  assert.equal(bookingPhase(day, at("2027-01-10", "08:59")), "coming");
  assert.equal(bookingPhase(day, at("2027-01-10", "09:00")), "running");
  assert.equal(bookingPhase(day, at("2027-01-10", "17:00")), "finished");
  assert.equal(bookingPhase(week, at("2027-01-15", "16:59")), "running");
  assert.equal(bookingPhase(week, at("2027-01-15", "17:00")), "finished");
  assert.equal(bookingPhase(makeBooking({ status: "cancelled", days: [] }), at("2027-01-01", "09:00")), "cancelled");
});

test("days that moved are shown as a second range", () => {
  const days = [
    { butlerId: "a", date: "2027-01-10", kind: "work" as const },
    { butlerId: "a", date: "2027-01-11", kind: "work" as const },
    { butlerId: "a", date: "2027-01-20", kind: "work" as const },
    { butlerId: "a", date: "2027-01-21", kind: "rest" as const },
  ];
  assert.deepEqual(workRanges(makeBooking({ days })), [
    { from: "2027-01-10", to: "2027-01-11" },
    { from: "2027-01-20", to: "2027-01-20" },
  ]);
});

test("messages close 24 hours after the end, and when cancelled", () => {
  assert.equal(canMessage(day, at("2027-01-11", "16:59")), true);
  assert.equal(canMessage(day, at("2027-01-11", "17:00")), false);
  assert.equal(canMessage(makeBooking({ status: "cancelled" }), at("2027-01-01", "09:00")), false);
});

test("cancelling is free until 24 hours before, then late, then closed", () => {
  assert.equal(cancelTerms(day, at("2027-01-09", "08:00")), "free");
  assert.equal(cancelTerms(day, at("2027-01-09", "09:00")), "free");
  assert.equal(cancelTerms(day, at("2027-01-09", "10:00")), "late");
  assert.equal(cancelTerms(day, at("2027-01-10", "09:00")), null);
});

test("one review, within 14 days after the end", () => {
  assert.equal(canReview(day, at("2027-01-10", "16:59")), false);
  assert.equal(canReview(day, at("2027-01-10", "17:00")), true);
  assert.equal(canReview(day, at("2027-01-24", "17:01")), false);
  assert.equal(canReview(makeBooking({ stars: 5 }), at("2027-01-11", "17:00")), false);
});

test("the nearest booking comes first, and the latest finished one", () => {
  const all = [["d", "2027-01-20"], ["a", "2027-01-01"], ["c", "2027-01-12"], ["b", "2027-01-05"]].map(([number, start]) =>
    makeBooking({ number, start }),
  );
  const { coming, past } = sortBookings(all, at("2027-01-10", "12:00"));
  assert.deepEqual(coming.map((item) => item.number), ["c", "d"]);
  assert.deepEqual(past.map((item) => item.number), ["b", "a"]);
});

test("book again keeps the answers, and only the rules are left", () => {
  const options = { bookingKey: "new", times: ["09:00"], taskIds: ["home" as const] };
  const draft = fitDraft(draftFromBooking(day), options);
  assert.deepEqual([draft.time, draft.taskIds, draft.notes, draft.address], [day.time, day.taskIds, day.notes, day.address]);
  assert.equal(firstOpenStep(draft), 3);
  assert.equal(firstOpenStep(fitDraft(draftFromBooking(day), { ...options, times: ["12:00"] })), 0);
  assert.equal(firstOpenStep(emptyDraft), 0);
  // It never goes straight to the summary, because that would hold the dates.
  assert.equal(firstOpenStep({ ...draft, adultAtHome: true, noBannedTasks: true }), 3);
});

test("the WhatsApp link has the message, and no number until there is one", () => {
  assert.equal(whatsAppLink(null, "Booking BTL-1 & more"), "https://wa.me/?text=Booking%20BTL-1%20%26%20more");
  assert.equal(whatsAppLink("50001234", "Hi"), "https://wa.me/96550001234?text=Hi");
});

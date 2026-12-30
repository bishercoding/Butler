import assert from "node:assert/strict";
import { test } from "node:test";
import type { Booking, BookingState } from "../data/types.ts";
import { sampleSettings as settings } from "../sample/settings.ts";
import { addDays, kuwaitMoment } from "./dates.ts";
import { emptyDraft } from "./draft.ts";
import { calendarRow, endedWorkDays, overtimeOf, recordOvertime, searchBookings, visitsOn } from "./office.ts";

const at = (date: string, time: string) => kuwaitMoment(date, time).getTime();
const week: Booking = {
  number: "BTL-1", customerName: "Sara", customerPhone: "50001234", butlerId: "a", type: "week", start: "2027-01-10",
  time: "10:00", taskIds: [], notes: "", address: emptyDraft.address, status: "confirmed", payment: "not-collected",
  priceFils: 1, freeCancelHours: 24, bookedAt: 0,
};
const day: Booking = { ...week, number: "BTL-2", customerName: "Ali", butlerId: "b", type: "day", time: "08:00" };
const state: BookingState = { holds: [], bookings: [week, day], overtime: [] };
const later = at("2027-02-01", "10:00");
const add = (from: BookingState, date: string, hours: number, now = later) =>
  recordOvertime(from, { bookingNumber: "BTL-1", date, hours }, settings, now);

test("today's visits are in time order, and a rest day is not a visit", () => {
  assert.deepEqual(visitsOn(state.bookings, "2027-01-10").map((item) => item.number), ["BTL-2", "BTL-1"]);
  assert.deepEqual(visitsOn(state.bookings, "2027-01-15").map((item) => item.number), ["BTL-1"]);
  assert.deepEqual(visitsOn(state.bookings, "2027-01-16"), []);
});

test("2 extra hours are accepted and 3 are refused", () => {
  const result = add(state, "2027-01-10", 2);
  assert.ok(result.ok);
  assert.deepEqual(overtimeOf(result.state, "BTL-1").priceFils, 2 * settings.overtimeHourFils);
  assert.deepEqual(add(state, "2027-01-10", 3), { ok: false, reason: "too-many-hours" });
  for (const hours of [-1, 1.5, NaN]) assert.deepEqual(add(state, "2027-01-10", hours), { ok: false, reason: "wrong-hours" });
});

test("adding hours twice for one day replaces them, so 2 + 2 is not possible", () => {
  const first = add(state, "2027-01-10", 2);
  assert.ok(first.ok);
  const second = add(first.state, "2027-01-10", 1);
  assert.ok(second.ok);
  assert.equal(overtimeOf(second.state, "BTL-1").hours, 1);
  const other = add(second.state, "2027-01-11", 2);
  assert.ok(other.ok);
  assert.equal(overtimeOf(other.state, "BTL-1").hours, 3);
  const removed = add(other.state, "2027-01-10", 0);
  assert.ok(removed.ok);
  assert.deepEqual(overtimeOf(removed.state, "BTL-1").entries.map((item) => item.date), ["2027-01-11"]);
});

test("extra hours need a work day of this booking that has ended", () => {
  assert.deepEqual(endedWorkDays(week, at("2027-01-11", "17:59")), ["2027-01-10"]);
  assert.deepEqual(endedWorkDays(week, at("2027-01-11", "18:00")), ["2027-01-10", "2027-01-11"]);
  assert.deepEqual(add(state, "2027-01-11", 1, at("2027-01-11", "17:59")), { ok: false, reason: "wrong-day" });
  assert.deepEqual(add(state, "2027-01-16", 1), { ok: false, reason: "wrong-day" });
});

test("the calendar shows bookings, holds that are running, rest days and days away", () => {
  const dates = Array.from({ length: 9 }, (_, index) => addDays("2027-01-09", index));
  const sample = { days: [{ butlerId: "b", date: "2027-01-12", kind: "work" as const }], blocked: [{ butlerId: "b", date: "2027-01-13" }] };
  const hold = { butlerId: "b", type: "day" as const, start: "2027-01-14", holder: "x", heldAt: 0, endsAt: 100 };
  const kinds = (id: string, now: number) =>
    calendarRow(id, dates, { ...state, holds: [hold] }, sample, now).map((cell) => cell.kind);
  assert.deepEqual(kinds("a", 0), ["free", "booked", "booked", "booked", "booked", "booked", "booked", "rest", "free"]);
  assert.deepEqual(kinds("b", 0), ["free", "booked", "free", "sample", "away", "held", "free", "free", "free"]);
  assert.equal(kinds("b", 100)[5], "free");
});

test("bookings are found by number, name or phone", () => {
  const find = (text: string) => searchBookings(state.bookings, text).map((item) => item.number);
  assert.deepEqual(find("btl-2"), ["BTL-2"]);
  assert.deepEqual(find(" sara "), ["BTL-1"]);
  assert.deepEqual(find("5000"), ["BTL-1", "BTL-2"]);
  assert.deepEqual(find("nobody"), []);
});

import assert from "node:assert/strict";
import { test } from "node:test";
import { addDays, kuwaitMoment } from "./dates.ts";
import { calendarRow, endedWorkDays, overtimeTotal, searchBookings, visitsOn } from "./office.ts";
import { makeBooking } from "./sample-booking.ts";

const at = (date: string, time: string) => kuwaitMoment(date, time).getTime();
const week = makeBooking({ number: "BTL-1", type: "week", time: "10:00" });
const day = makeBooking({ number: "BTL-2", customerName: "Ali", butlerId: "b", time: "08:00" });

test("today's visits are in time order, without rest days or cancelled bookings", () => {
  const all = [week, day, makeBooking({ number: "BTL-3", status: "cancelled" })];
  assert.deepEqual(visitsOn(all, "2027-01-10").map((item) => item.number), ["BTL-2", "BTL-1"]);
  assert.deepEqual(visitsOn(all, "2027-01-16"), []);
});

test("extra hours can be added after a work day ends", () => {
  assert.deepEqual(endedWorkDays(week, at("2027-01-11", "17:59")), ["2027-01-10"]);
  assert.deepEqual(endedWorkDays(week, at("2027-01-11", "18:00")), ["2027-01-10", "2027-01-11"]);
  const overtime = [{ date: "2027-01-10", hours: 2, priceFils: 8000 }, { date: "2027-01-11", hours: 1, priceFils: 4000 }];
  assert.deepEqual(overtimeTotal(makeBooking({ overtime })), { hours: 3, priceFils: 12_000 });
});

test("the calendar shows bookings, holds, rest days, days off and replacements", () => {
  const dates = Array.from({ length: 9 }, (_, index) => addDays("2027-01-09", index));
  const hold = makeBooking({ butlerId: "b", start: "2027-01-14", status: "held" });
  const replaced = { ...week, days: week.days.map((item, index) => (index < 5 ? item : { ...item, butlerId: "c" })) };
  const kinds = (id: string) =>
    calendarRow(id, dates, [replaced, day, hold], [{ butlerId: "b", date: "2027-01-13" }]).map((cell) => cell.kind);
  assert.deepEqual(kinds("a"), ["free", "booked", "booked", "booked", "booked", "booked", "free", "free", "free"]);
  assert.deepEqual(kinds("b"), ["free", "booked", "free", "free", "away", "held", "free", "free", "free"]);
  assert.deepEqual(kinds("c"), ["free", "free", "free", "free", "free", "free", "booked", "rest", "free"]);
});

test("bookings are found by number, name or phone", () => {
  const find = (text: string) => searchBookings([week, day], text).map((item) => item.number);
  assert.deepEqual(find("btl-2"), ["BTL-2"]);
  assert.deepEqual(find(" sara "), ["BTL-1"]);
  assert.deepEqual(find("5000"), ["BTL-1", "BTL-2"]);
});

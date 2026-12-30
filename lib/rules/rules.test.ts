import assert from "node:assert/strict";
import { test } from "node:test";
import type { BookingType } from "../data/types.ts";
import { sampleSettings as settings } from "../sample/settings.ts";
import { bookingDays, canCancelForFree, checkAvailability, type Calendar } from "./booking.ts";
import { addDays, isRealDate, kuwaitDate, kuwaitMoment } from "./dates.ts";
import { bookingPriceFils, formatKwd, parseKwd } from "./money.ts";

const now = kuwaitMoment("2027-01-01", "10:00");
const empty: Calendar = { days: [], blocked: [] };

function booked(...bookings: [BookingType, string][]): Calendar {
  return { days: bookings.flatMap(([type, start]) => bookingDays("a", type, start)), blocked: [] };
}

function check(type: BookingType, start: string, calendar = empty, time = "09:00", at = now) {
  const result = checkAvailability({ butlerId: "a", type, start, time }, calendar, settings, at);
  return result.ok ? "ok" : result.reason;
}

test("a free day and a free week can be booked", () => {
  assert.equal(check("day", "2027-01-10"), "ok");
  assert.equal(check("week", "2027-01-10"), "ok");
});

test("a week is 6 work days in a row, then a rest day, across a month end", () => {
  const days = bookingDays("a", "week", "2027-01-28");
  assert.deepEqual(days.map((day) => day.date), [
    "2027-01-28", "2027-01-29", "2027-01-30", "2027-01-31", "2027-02-01", "2027-02-02", "2027-02-03",
  ]);
  assert.deepEqual(days.map((day) => day.kind), ["work", "work", "work", "work", "work", "work", "rest"]);
});

test("a booked day is refused, also inside or at the end of a week", () => {
  const calendar = booked(["day", "2027-01-12"]);
  assert.equal(check("day", "2027-01-12", calendar), "already-booked");
  assert.equal(check("week", "2027-01-10", calendar), "already-booked");
  // 12 January would be this week's rest day.
  assert.equal(check("week", "2027-01-06", calendar), "already-booked");
});

test("another butler's booking does not matter", () => {
  const calendar = { days: bookingDays("b", "week", "2027-01-10"), blocked: [{ butlerId: "b", date: "2027-01-09" }] };
  assert.equal(check("day", "2027-01-10", calendar), "ok");
  assert.equal(check("day", "2027-01-09", calendar), "ok");
});

test("the rest day is refused, and the day after it is free", () => {
  const calendar = booked(["week", "2027-01-10"]);
  assert.equal(check("day", "2027-01-16", calendar), "rest-day");
  assert.equal(check("day", "2027-01-17", calendar), "ok");
  assert.equal(check("week", "2027-01-17", calendar), "ok");
});

test("days away are refused, but a rest day may fall on one", () => {
  const calendar: Calendar = { days: [], blocked: [{ butlerId: "a", date: "2027-01-16" }] };
  assert.equal(check("day", "2027-01-16", calendar), "butler-away");
  assert.equal(check("week", "2027-01-12", calendar), "butler-away");
  assert.equal(check("week", "2027-01-10", calendar), "ok");
});

test("a 7th work day in a row is refused before, after and in the middle", () => {
  const six = booked(...["10", "11", "12", "13", "14", "15"].map((d): [BookingType, string] => ["day", `2027-01-${d}`]));
  assert.equal(check("day", "2027-01-16", six), "too-many-days-in-a-row");
  assert.equal(check("day", "2027-01-09", six), "too-many-days-in-a-row");
  assert.equal(check("day", "2027-01-17", six), "ok");

  const gap = booked(...["10", "11", "12", "14", "15", "16"].map((d): [BookingType, string] => ["day", `2027-01-${d}`]));
  assert.equal(check("day", "2027-01-13", gap), "too-many-days-in-a-row");

  const five = booked(...["10", "11", "12", "13", "14"].map((d): [BookingType, string] => ["day", `2027-01-${d}`]));
  assert.equal(check("day", "2027-01-15", five), "ok");
});

test("a week right after a work day is refused", () => {
  assert.equal(check("week", "2027-01-11", booked(["day", "2027-01-10"])), "too-many-days-in-a-row");
});

test("booking closes 12 hours before the start", () => {
  const start = kuwaitMoment("2027-01-02", "09:00").getTime();
  const twelve = 12 * 60 * 60 * 1000;
  assert.equal(check("day", "2027-01-02", empty, "09:00", new Date(start - twelve)), "ok");
  assert.equal(check("day", "2027-01-02", empty, "09:00", new Date(start - twelve + 1)), "too-soon");
  assert.equal(check("day", "2026-12-01"), "too-soon");
});

test("booking opens 60 days ahead", () => {
  assert.equal(check("day", addDays("2027-01-01", 60)), "ok");
  assert.equal(check("day", addDays("2027-01-01", 61)), "too-far-ahead");
});

test("wrong dates and times are refused", () => {
  assert.equal(check("day", "2027-02-30"), "invalid-date");
  assert.equal(check("day", "soon"), "invalid-date");
  assert.equal(check("day", "2027-01-10", empty, "15:00"), "invalid-time");
  assert.equal(isRealDate("2028-02-29"), true);
});

test("days follow Kuwait time, not UTC", () => {
  assert.equal(kuwaitDate(new Date("2027-01-01T20:59:59Z")), "2027-01-01");
  assert.equal(kuwaitDate(new Date("2027-01-01T21:00:00Z")), "2027-01-02");
});

test("cancelling is free until 24 hours before the start", () => {
  const free = (at: Date) => canCancelForFree("2027-01-10", "09:00", settings.freeCancelHours, at);
  assert.equal(free(kuwaitMoment("2027-01-09", "08:00")), true);
  assert.equal(free(kuwaitMoment("2027-01-09", "09:00")), true);
  assert.equal(free(kuwaitMoment("2027-01-09", "09:01")), false);
});

test("prices use whole fils and show 3 decimals", () => {
  assert.equal(bookingPriceFils("day", settings), settings.dayPriceFils);
  assert.equal(bookingPriceFils("week", settings), settings.weekPriceFils);
  assert.equal(formatKwd(25_000, "en"), "25.000 KWD");
  assert.equal(formatKwd(1_234_050, "en"), "1,234.050 KWD");
  assert.equal(formatKwd(5, "ar"), "0.005 د.ك");
  assert.throws(() => formatKwd(10.5, "en"));
});

test("prices typed by the office become whole fils", () => {
  assert.deepEqual(["25", "25.5", "25.050", " 130.000 ", "0.005"].map(parseKwd), [25_000, 25_500, 25_050, 130_000, 5]);
  assert.deepEqual(["", "-1", "1.2345", "1,000", "abc", "."].map(parseKwd), Array(6).fill(null));
});

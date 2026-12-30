import assert from "node:assert/strict";
import { test } from "node:test";
import { decodeDays, encodeDays } from "../data/demo-days.ts";
import { sampleSettings as settings } from "../sample/settings.ts";
import { kuwaitMoment } from "./dates.ts";
import { emptyDraft } from "./draft.ts";
import { type BookingDetails, busyDays, confirmHold, findHold, noBookings, placeHold, releaseHolds } from "./hold.ts";

const MINUTE = 60_000;
const start = kuwaitMoment("2027-01-01", "10:00").getTime();
const calendar = { days: [], blocked: [] };
const by = (holder: string, now = start) => ({ holder, calendar, settings, now });
const day = { butlerId: "a", type: "day" as const, start: "2027-01-10", time: "09:00" };
const week = { ...day, type: "week" as const };
const details = (request: typeof day | typeof week, number = "1"): BookingDetails => ({
  ...request, number, customerName: "Test", customerPhone: "50001234", taskIds: ["home"], notes: "", address: emptyDraft.address,
});

test("only the first person can hold a date", () => {
  const first = placeHold(noBookings, day, by("one"))!;
  assert.equal(findHold(first, "one", day)?.endsAt, start + 15 * MINUTE);
  assert.equal(placeHold(first, day, by("two")), null);
  // A week that touches the held day is refused too. Another butler is free.
  assert.equal(placeHold(first, { ...week, start: "2027-01-06" }, by("two")), null);
  assert.ok(placeHold(first, { ...day, butlerId: "b" }, by("two")));
});

test("coming back to the summary does not make the hold longer", () => {
  const first = placeHold(noBookings, day, by("one"))!;
  assert.equal(placeHold(first, day, by("one", start + 10 * MINUTE)), first);
});

test("the date opens again after 15 minutes", () => {
  const first = placeHold(noBookings, day, by("one"))!;
  assert.equal(placeHold(first, day, by("two", start + 15 * MINUTE - 1)), null);
  const second = placeHold(first, day, by("two", start + 15 * MINUTE))!;
  assert.equal(second.holds.length, 1);
  assert.equal(confirmHold(second, details(day), by("one", start + 16 * MINUTE)), null);
  assert.ok(confirmHold(second, details(day), by("two", start + 16 * MINUTE)));
});

test("an ended hold cannot be confirmed, even if nobody took the date", () => {
  const first = placeHold(noBookings, day, by("one"))!;
  assert.equal(confirmHold(first, details(day), by("one", start + 15 * MINUTE)), null);
  assert.ok(placeHold(first, day, by("one", start + 15 * MINUTE)));
});

test("a booking needs a hold, blocks the date, and cannot be made twice", () => {
  assert.equal(confirmHold(noBookings, details(day), by("one")), null);
  const held = placeHold(noBookings, week, by("one"))!;
  const booked = confirmHold(held, details(week), by("one", start + MINUTE))!;
  assert.equal(booked.holds.length, 0);
  assert.equal(booked.bookings[0].priceFils, settings.weekPriceFils);
  assert.equal(booked.bookings[0].payment, "not-collected");
  assert.equal(confirmHold(booked, details(week, "2"), by("one", start + MINUTE)), null);
  for (const holder of ["one", "two"]) {
    // 16 January is the rest day.
    for (const date of ["2027-01-10", "2027-01-15", "2027-01-16"]) {
      assert.equal(placeHold(booked, { ...day, start: date }, by(holder)), null, `${holder} ${date}`);
    }
    assert.ok(placeHold(booked, { ...day, start: "2027-01-17" }, by(holder)));
  }
});

test("the price stays the same when the settings change", () => {
  const held = placeHold(noBookings, day, by("one"))!;
  const booked = confirmHold(held, details(day), by("one"))!;
  const later = { ...settings, dayPriceFils: 99_000 };
  const next = placeHold(booked, { ...day, start: "2027-01-12" }, { ...by("one"), settings: later })!;
  assert.equal(next.bookings[0].priceFils, settings.dayPriceFils);
});

test("holding other dates, or letting go, frees the first ones", () => {
  const first = placeHold(noBookings, day, by("one"))!;
  const moved = placeHold(first, { ...day, start: "2027-01-12" }, by("one"))!;
  assert.ok(placeHold(moved, day, by("two")));
  assert.ok(placeHold(releaseHolds(first, "one"), day, by("two")));
});

test("a hold made just before the 12-hour limit can still be confirmed", () => {
  const limit = kuwaitMoment("2027-01-09", "21:00").getTime();
  const held = placeHold(noBookings, day, by("one", limit))!;
  assert.ok(confirmHold(held, details(day), by("one", limit + 5 * MINUTE)));
  assert.equal(placeHold(noBookings, day, by("one", limit + 1)), null);
});

test("the server sees the same busy days through the cookie", () => {
  const held = placeHold(noBookings, week, by("one"))!;
  const booked = confirmHold(held, details(week), by("one"))!;
  const state = placeHold(booked, { ...day, butlerId: "b" }, by("two"))!;
  const text = encodeDays(state, "2027-01-01");
  const sort = (days: { butlerId: string; date: string }[]) => days.map((d) => d.butlerId + d.date).sort();
  assert.deepEqual(sort(decodeDays(text, start)), sort(busyDays(state, start)));
  // After the hold ends, only the booking is left.
  assert.equal(decodeDays(text, start + 15 * MINUTE).length, 7);
  assert.equal(encodeDays(state, "2027-02-01"), "");
  assert.deepEqual(decodeDays("x_w_2027-99-01_0.a_z_2027-01-01_0..a_d_2027-01-01_abc", start), []);
  assert.deepEqual(decodeDays(undefined, start), []);
});

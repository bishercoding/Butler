import assert from "node:assert/strict";
import { test } from "node:test";
import { sampleButlers as butlers } from "../sample/butlers.ts";
import { sampleReviews } from "../sample/reviews.ts";
import { sampleSettings as settings } from "../sample/settings.ts";
import { bookingDays } from "./booking.ts";
import { addDays, kuwaitDate, kuwaitMoment } from "./dates.ts";
import { averageRatings } from "./reviews.ts";
import { filterButlers, isDateOpen, listFreeDates, parseFilters, type ButlerFilters } from "./search.ts";

const now = kuwaitMoment("2027-01-01", "10:00");
const today = kuwaitDate(now);
const book = (butlerId: string, type: "day" | "week", inDays: number) => bookingDays(butlerId, type, addDays(today, inDays));
const calendar = {
  days: [...book("yousef", "week", 9), ...book("mariam", "day", 3), ...book("khaled", "week", 4)],
  blocked: [{ butlerId: "noura", date: addDays(today, 5) }],
};

const find = (filters: Partial<ButlerFilters>) =>
  filterButlers(butlers, { type: "day", ...filters }, calendar, settings, now).map((butler) => butler.id);

test("no filters shows everyone", () => {
  assert.equal(find({}).length, 8);
});

test("filters work together", () => {
  assert.deepEqual(find({ gender: "woman", language: "ar" }), ["mariam", "noura"]);
  // Noura is away 5 days from today, and Mariam is booked 3 days from today.
  assert.deepEqual(find({ gender: "woman", language: "ar", date: addDays(today, 5) }), ["mariam"]);
  assert.deepEqual(find({ gender: "woman", language: "ar", date: addDays(today, 3) }), ["noura"]);
  assert.deepEqual(find({ gender: "man", language: "fr" }), []);
});

test("a week needs more free days than a day", () => {
  const date = addDays(today, 5);
  assert.ok(find({ date }).includes("yousef"));
  // Yousef is booked again 9 days from today.
  assert.ok(!find({ date, type: "week" }).includes("yousef"));
});

test("dates that are too soon or too far ahead are closed", () => {
  assert.equal(isDateOpen(today, settings, now), false);
  assert.equal(isDateOpen(addDays(today, 1), settings, now), true);
  assert.equal(isDateOpen(addDays(today, 60), settings, now), true);
  assert.equal(isDateOpen(addDays(today, 61), settings, now), false);
});

test("a date stays open while its latest start time can still be booked", () => {
  // At 11 pm, 8:00 to 10:00 tomorrow are closed, but 11:00 and 12:00 are open.
  assert.equal(isDateOpen("2027-01-02", settings, kuwaitMoment("2027-01-01", "23:00")), true);
  assert.equal(isDateOpen("2027-01-02", settings, kuwaitMoment("2027-01-02", "00:01")), false);
});

test("wrong values in the address are ignored", () => {
  assert.deepEqual(
    parseFilters({ date: "2027-02-30", type: "year", gender: ["man", "woman"], language: "xx", task: "<b>" }),
    { date: undefined, type: "day", gender: undefined, language: undefined, task: undefined },
  );
  assert.equal(parseFilters({ type: "week" }).type, "week");
});

test("ratings are averages, and a new butler has none", () => {
  const ratings = averageRatings(sampleReviews);
  assert.deepEqual(ratings.yousef, { average: 4.5, count: 2 });
  assert.equal(ratings.noura, undefined);
});

test("a butler's calendar closes booked days, rest days and closed dates", () => {
  const dates = listFreeDates("khaled", calendar, settings, now);
  const on = (days: number) => dates.find((item) => item.date === addDays(today, days));
  assert.equal(dates[0].date, today);
  assert.equal(on(0)?.day, false);
  assert.equal(on(1)?.day, true);
  // Khaled has a week from day 4 to day 9, then rests on day 10.
  for (const days of [4, 9, 10]) assert.equal(on(days)?.day, false, `day ${days}`);
  // Working on day 3 would be a 7th day in a row.
  assert.equal(on(3)?.day, false);
  assert.equal(on(11)?.day, true);
  assert.equal(on(11)?.week, true);
  assert.equal(on(1)?.week, false);
  // The last date to start is day 60. Its rest day, day 66, is still listed.
  assert.equal(on(60)?.week, true);
  assert.equal(on(61)?.day, false);
  assert.equal(dates.at(-1)?.date, addDays(today, 66));
});

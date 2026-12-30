import assert from "node:assert/strict";
import { test } from "node:test";
import { getButlers, getCalendar, getRatings, getSettings } from "../data/index.ts";
import { addDays, kuwaitDate, kuwaitMoment } from "./dates.ts";
import { filterButlers, isDateOpen, parseFilters, type ButlerFilters } from "./search.ts";

const now = kuwaitMoment("2027-01-01", "10:00");
const today = kuwaitDate(now);
const [butlers, calendar, settings] = await Promise.all([getButlers(), getCalendar(today), getSettings()]);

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

test("ratings are averages, and a new butler has none", async () => {
  const ratings = await getRatings();
  assert.deepEqual(ratings.yousef, { average: 4.5, count: 2 });
  assert.equal(ratings.noura, undefined);
});

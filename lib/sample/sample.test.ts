import assert from "node:assert/strict";
import { test } from "node:test";
import { type Calendar, checkAvailability } from "../rules/booking.ts";
import { kuwaitDate, kuwaitMoment } from "../rules/dates.ts";
import { languageCodes, taskIds } from "../rules/search.ts";
import { sampleButlers } from "./butlers.ts";
import { sampleBlockedDates, sampleBookingDays } from "./calendar.ts";
import { sampleSettings } from "./settings.ts";
import { sampleTasks } from "./tasks.ts";

test("there are 8 butlers with different ids, men and women", () => {
  assert.equal(new Set(sampleButlers.map((butler) => butler.id)).size, 8);
  assert.equal(sampleButlers.filter((butler) => butler.gender === "woman").length, 4);
});

test("every task and language is known to the filters", () => {
  assert.deepEqual(sampleTasks.map((task) => task.id), taskIds);
  const offered = new Set(sampleButlers.flatMap((butler) => butler.taskIds));
  assert.deepEqual([...offered].sort(), [...taskIds].sort());
  assert.ok(sampleButlers.every((butler) => butler.languages.every((code) => languageCodes.includes(code))));
});

test("the sample bookings follow the booking rules", () => {
  const now = kuwaitMoment("2027-01-01", "08:00");
  const today = kuwaitDate(now);
  const days = sampleBookingDays(today);
  const accepted: Calendar = { days: [], blocked: sampleBlockedDates(today) };
  for (const day of days.filter((item) => item.kind === "work")) {
    const request = { butlerId: day.butlerId, type: "day" as const, start: day.date, time: "09:00" };
    assert.deepEqual(checkAvailability(request, accepted, sampleSettings, now), { ok: true }, `${day.butlerId} ${day.date}`);
    accepted.days.push(day);
  }
  const keys = days.map((day) => `${day.butlerId} ${day.date}`);
  assert.equal(new Set(keys).size, keys.length);
});

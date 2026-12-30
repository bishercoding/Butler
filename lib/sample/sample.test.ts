import assert from "node:assert/strict";
import { test } from "node:test";
import { getButler, getButlers, getCalendar, getReviews, getSettings, getTasks } from "../data/index.ts";
import { checkAvailability, type Calendar } from "../rules/booking.ts";
import { kuwaitDate, kuwaitMoment } from "../rules/dates.ts";

test("there are 8 butlers with different ids, men and women", async () => {
  const butlers = await getButlers();
  assert.equal(butlers.length, 8);
  assert.equal(new Set(butlers.map((butler) => butler.id)).size, 8);
  assert.equal(butlers.filter((butler) => butler.gender === "woman").length, 4);
});

test("every butler's tasks exist, and every task has a butler", async () => {
  const [butlers, tasks] = await Promise.all([getButlers(), getTasks()]);
  const offered = new Set(butlers.flatMap((butler) => butler.taskIds));
  assert.deepEqual([...offered].sort(), tasks.map((task) => task.id).sort());
});

test("butlers and reviews can be found by id", async () => {
  assert.equal((await getButler("mariam"))?.name.en, "Mariam");
  assert.equal(await getButler("nobody"), null);
  assert.equal((await getReviews("yousef")).length, 2);
  assert.equal((await getReviews("noura")).length, 0);
});

test("the sample bookings follow the booking rules", async () => {
  const now = kuwaitMoment("2027-01-01", "08:00");
  const [{ days, blocked }, settings] = await Promise.all([getCalendar(kuwaitDate(now)), getSettings()]);
  const accepted: Calendar = { days: [], blocked };
  for (const day of days.filter((item) => item.kind === "work")) {
    const request = { butlerId: day.butlerId, type: "day" as const, start: day.date, time: "09:00" };
    assert.deepEqual(checkAvailability(request, accepted, settings, now), { ok: true }, `${day.butlerId} ${day.date}`);
    accepted.days.push(day);
  }
  const keys = days.map((day) => `${day.butlerId} ${day.date}`);
  assert.equal(new Set(keys).size, keys.length);
});

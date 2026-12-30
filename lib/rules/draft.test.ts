import assert from "node:assert/strict";
import { test } from "node:test";
import type { BookingDraft } from "../data/types.ts";
import { emptyDraft, fitDraft, missingFields, openStep } from "./draft.ts";

const options = { bookingKey: "a", times: ["09:00", "10:00"], taskIds: ["home" as const, "shopping" as const] };
const full: BookingDraft = {
  bookingKey: "a",
  time: "09:00",
  taskIds: ["home"],
  notes: "",
  address: { governorate: "hawalli", area: "Test", block: "1", street: "1", building: "1", directions: "" },
  adultAtHome: true,
  noBannedTasks: true,
};

test("answers stay the same for the same booking", () => {
  assert.deepEqual(fitDraft(full, options), full);
});

test("a different booking keeps the address but asks for the rules again", () => {
  const draft = fitDraft(full, { ...options, bookingKey: "b" });
  assert.deepEqual(draft.address, full.address);
  assert.equal(draft.adultAtHome, false);
  assert.equal(draft.noBannedTasks, false);
});

test("a time or task that is not possible is removed", () => {
  const draft = fitDraft({ ...full, time: "08:00", taskIds: ["driving", "home"] }, options);
  assert.equal(draft.time, "");
  assert.deepEqual(draft.taskIds, ["home"]);
});

test("a task or a note is needed, and spaces are not a note", () => {
  assert.deepEqual(missingFields({ ...full, taskIds: [], notes: "  " }, "tasks"), ["tasks"]);
  assert.deepEqual(missingFields({ ...full, taskIds: [], notes: "Water the plants" }, "tasks"), []);
});

test("directions are the only address field that can be empty", () => {
  assert.deepEqual(missingFields(full, "address"), []);
  assert.deepEqual(missingFields(emptyDraft, "address"), ["governorate", "area", "block", "street", "building"]);
});

test("both rules must be accepted", () => {
  assert.deepEqual(missingFields({ ...full, adultAtHome: false }, "rules"), ["adultAtHome"]);
  assert.deepEqual(missingFields({ ...full, noBannedTasks: false }, "rules"), ["noBannedTasks"]);
});

test("nobody can skip a step by changing the address", () => {
  assert.equal(openStep(emptyDraft, 4), 0);
  assert.equal(openStep({ ...full, taskIds: [] }, 3), 1);
  assert.equal(openStep({ ...full, adultAtHome: false }, 4), 3);
  assert.equal(openStep(full, 4), 4);
  assert.equal(openStep(full, 1), 1);
  assert.equal(openStep(full, 99), 4);
  assert.equal(openStep(full, -1), 0);
  assert.equal(openStep(full, NaN), 0);
});

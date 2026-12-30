import assert from "node:assert/strict";
import { test } from "node:test";
import { languageCodes, taskIds } from "../rules/search.ts";
import { sampleButlers } from "./butlers.ts";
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

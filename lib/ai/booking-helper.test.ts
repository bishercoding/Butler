import assert from "node:assert/strict";
import { test } from "node:test";
import { askHelper, readAnswer } from "./booking-helper.ts";

const today = "2027-01-01";
const good = {
  is_booking_request: true, date: "2027-01-08", length: "day", gender: "woman", language: "ar",
  tasks: ["events", "home"], start_time: "12:00", notes: "Dinner for 10",
};
const reply = (body: unknown, status = 200) => async () => new Response(JSON.stringify(body), { status });
const stop = (content: unknown) => ({ choices: [{ finish_reason: "stop", message: { content: JSON.stringify(content) } }] });
const ask = (send: typeof fetch) => askHelper("x", { key: "k", model: "m", today, startTimes: ["12:00"], send });

test("a good answer becomes filters and form answers", () => {
  assert.deepEqual(readAnswer(JSON.stringify(good), today), {
    date: "2027-01-08", type: "day", gender: "woman", language: "ar", taskIds: ["home", "events"], time: "12:00", notes: "Dinner for 10",
  });
});

test("choices that Butler does not have are dropped", () => {
  const odd = { ...good, date: "2026-12-01", length: "month", gender: "any", language: "xx", tasks: ["fly", "queue", "office", 3], start_time: "noon", notes: 5 };
  assert.deepEqual(readAnswer(JSON.stringify(odd), today), {
    date: undefined, type: "day", gender: undefined, language: undefined, taskIds: ["office", "queue"], time: "", notes: "",
  });
});

test("text that is not a request, or not JSON, gives no answer", () => {
  assert.equal(readAnswer(JSON.stringify({ ...good, is_booking_request: false }), today), null);
  for (const text of ["", "hello", "null", "[]"]) assert.equal(readAnswer(text, today), null);
});

test("the request asks for the fixed format and for no data collection", async () => {
  let sent: Record<string, never> = {};
  const result = await ask(async (_url, init) => {
    sent = JSON.parse(String(init?.body));
    return reply(stop(good))();
  });
  assert.equal(result.ok, true);
  const { provider, response_format: format } = sent as unknown as {
    provider: object; response_format: { json_schema: { strict: boolean } };
  };
  assert.deepEqual(provider, { require_parameters: true, data_collection: "deny" });
  assert.equal(format.json_schema.strict, true);
});

test("errors, cut answers and refusals never crash the page", async (t) => {
  t.mock.method(console, "error", () => {});
  const failed = { ok: false, reason: "failed" };
  assert.deepEqual(await ask(reply({ error: { code: 402, message: "no credit" } }, 402)), failed);
  assert.deepEqual(await ask(reply({ error: { code: 502, message: "down" } })), failed);
  assert.deepEqual(await ask(reply({ choices: [{ finish_reason: "length", message: { content: "" } }] })), failed);
  assert.deepEqual(await ask(async () => { throw new Error("offline"); }), failed);
  assert.deepEqual(await ask(reply({ choices: [{ finish_reason: "content_filter", message: { refusal: "no" } }] })), { ok: false, reason: "unclear" });
});

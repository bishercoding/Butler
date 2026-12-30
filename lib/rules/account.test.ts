import assert from "node:assert/strict";
import { test } from "node:test";
import { bookingStop, checkCode, parseKuwaitMobile } from "./account.ts";

test("Kuwait mobile numbers are read in the ways people type them", () => {
  for (const text of ["50001234", "5000 1234", "+965 5000 1234", "0096550001234", "965-5000-1234", "٥٠٠٠١٢٣٤"]) {
    assert.equal(parseKuwaitMobile(text), "50001234", text);
  }
  assert.equal(parseKuwaitMobile("41001234"), "41001234");
  // A mobile number may itself start with 965.
  assert.equal(parseKuwaitMobile("96512345"), "96512345");
});

test("landlines, short numbers and other countries are refused", () => {
  for (const text of ["", "22451234", "5000123", "500012345", "+966 50001234", "abcdefgh"]) {
    assert.equal(parseKuwaitMobile(text), null, text);
  }
});

test("a code works once it matches, also with Arabic digits", () => {
  const sent = { code: "120459", sentAt: 0, wrongTries: 0 };
  assert.equal(checkCode(sent, "120459", 1000), "ok");
  assert.equal(checkCode(sent, " ١٢٠٤٥٩ ", 1000), "ok");
  assert.equal(checkCode(sent, "120458", 1000), "wrong");
});

test("a code ends after 5 minutes", () => {
  const sent = { code: "120459", sentAt: 0, wrongTries: 0 };
  assert.equal(checkCode(sent, "120459", 5 * 60_000 - 1), "ok");
  assert.equal(checkCode(sent, "120459", 5 * 60_000), "expired");
});

test("the 5th wrong try stops the code, even if the next one is right", () => {
  const sent = { code: "120459", sentAt: 0, wrongTries: 3 };
  assert.equal(checkCode(sent, "0", 1), "wrong");
  assert.equal(checkCode({ ...sent, wrongTries: 4 }, "0", 1), "too-many-tries");
  assert.equal(checkCode({ ...sent, wrongTries: 4 }, "120459", 1), "ok");
  assert.equal(checkCode({ ...sent, wrongTries: 5 }, "120459", 1), "too-many-tries");
});

test("only a signed-in customer with an approved ID can book", () => {
  const customer = { name: "Test", phone: "50001234" };
  const account = { customer, signedIn: true, idCheck: null };
  assert.equal(bookingStop({ customer: null, signedIn: false, idCheck: null }), "sign-in");
  assert.equal(bookingStop({ customer, signedIn: false, idCheck: { status: "approved" } }), "sign-in");
  assert.equal(bookingStop(account), "send-id");
  assert.equal(bookingStop({ ...account, idCheck: { status: "waiting" } }), "id-waiting");
  assert.equal(bookingStop({ ...account, idCheck: { status: "rejected" } }), "id-rejected");
  assert.equal(bookingStop({ ...account, idCheck: { status: "approved" } }), null);
});

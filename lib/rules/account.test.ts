import assert from "node:assert/strict";
import { test } from "node:test";
import { bookingStop, parseKuwaitMobile } from "./account.ts";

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

test("only a customer with an approved ID can book", () => {
  const customer = { name: "Test", phone: "50001234" };
  const withId = (status: "waiting" | "approved" | "rejected") => ({ customer, idCheck: { status, reason: null } });
  assert.equal(bookingStop({ customer: null, idCheck: null }), "sign-in");
  assert.equal(bookingStop({ customer, idCheck: null }), "send-id");
  assert.equal(bookingStop(withId("waiting")), "id-waiting");
  assert.equal(bookingStop(withId("rejected")), "id-rejected");
  assert.equal(bookingStop(withId("approved")), null);
});

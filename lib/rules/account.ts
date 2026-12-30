import type { Account } from "../data/types.ts";

export const CODE_LENGTH = 6;
export const CODE_MINUTES = 5;
export const CODE_MAX_TRIES = 5;

/** Turns Arabic digits (٠-٩ and ۰-۹) into 0-9, so both keyboards work. */
export function westernDigits(text: string): string {
  return text
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0));
}

/** Reads a Kuwait mobile number and returns its 8 digits, or null if it is not one. */
export function parseKuwaitMobile(text: string): string | null {
  const digits = westernDigits(text)
    .replace(/[\s\-()]/g, "")
    .replace(/^(\+|00)?965(?=\d{8}$)/, "");
  return /^([569]\d|41)\d{6}$/.test(digits) ? digits : null;
}

export type SentCode = { code: string; sentAt: number; wrongTries: number };
export type CodeResult = "ok" | "wrong" | "expired" | "too-many-tries";

export function checkCode(sent: SentCode, typed: string, now: number): CodeResult {
  if (sent.wrongTries >= CODE_MAX_TRIES) return "too-many-tries";
  if (now - sent.sentAt >= CODE_MINUTES * 60_000) return "expired";
  if (westernDigits(typed).trim() === sent.code) return "ok";
  return sent.wrongTries + 1 >= CODE_MAX_TRIES ? "too-many-tries" : "wrong";
}

export type BookingStop = "sign-in" | "send-id" | "id-waiting" | "id-rejected";

/** Why this person cannot book yet, or null if they can. */
export function bookingStop({ customer, signedIn, idCheck }: Account): BookingStop | null {
  if (!customer || !signedIn) return "sign-in";
  if (!idCheck) return "send-id";
  if (idCheck.status === "waiting") return "id-waiting";
  if (idCheck.status === "rejected") return "id-rejected";
  return null;
}

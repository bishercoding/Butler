import type { Account } from "../data/types.ts";

export const PASSWORD_MIN = 8;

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

export type BookingStop = "sign-in" | "send-id" | "id-waiting" | "id-rejected";

/** Why this person cannot book yet, or null if they can. */
export function bookingStop({ customer, idCheck }: Account): BookingStop | null {
  if (!customer) return "sign-in";
  if (!idCheck) return "send-id";
  if (idCheck.status === "waiting") return "id-waiting";
  if (idCheck.status === "rejected") return "id-rejected";
  return null;
}

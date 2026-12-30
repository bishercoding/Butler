import type { BookingType, Settings } from "../data/types.ts";

export function bookingPriceFils(type: BookingType, settings: Settings): number {
  return type === "day" ? settings.dayPriceFils : settings.weekPriceFils;
}

/** Shows fils as KWD with 3 decimals: 25000 becomes "25.000 KWD". */
export function formatKwd(fils: number, locale: "en" | "ar"): string {
  if (!Number.isSafeInteger(fils) || fils < 0) {
    throw new Error(`Money must be a whole number of fils, got ${fils}`);
  }
  const dinars = Math.floor(fils / 1000).toLocaleString("en-US");
  const rest = String(fils % 1000).padStart(3, "0");
  return `${dinars}.${rest} ${locale === "ar" ? "د.ك" : "KWD"}`;
}

/** Reads KWD such as "25" or "25.500" as fils, or null if it is not a price. */
export function parseKwd(text: string): number | null {
  const match = text.trim().match(/^(\d{1,6})(?:\.(\d{1,3}))?$/);
  return match ? Number(match[1]) * 1000 + Number((match[2] ?? "").padEnd(3, "0")) : null;
}

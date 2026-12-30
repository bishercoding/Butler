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

// Kept apart from the texts, so browser code does not load both languages.
import type { Locale } from "./i18n";
import { HOURS_PER_DAY } from "./rules/booking";

/** Fills {placeholders} in a text. */
export function fill(text: string, values: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (match, key) => String(values[key] ?? match));
}

// Arabic text with the same calendar and digits as the rest of the site.
const dateLocales = { en: "en-GB", ar: "ar-KW-u-nu-latn-ca-gregory" };

function format(date: string, locale: Locale, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(dateLocales[locale], { ...options, timeZone: "UTC" }).format(
    new Date(`${date}T00:00:00Z`),
  );
}

/** Shows a calendar day such as "Sunday 10 January" in the visitor's language. */
export function formatDate(date: string, locale: Locale): string {
  return format(date, locale, { weekday: "long", day: "numeric", month: "long" });
}

/** Shows a calendar day in few letters, such as "Sun, 10/01". */
export function formatShortDate(date: string, locale: Locale): string {
  return format(date, locale, { weekday: locale === "ar" ? "long" : "short", day: "numeric", month: "numeric" });
}

/** Shows a month such as "2027-01" as "January 2027". */
export function formatMonth(month: string, locale: Locale): string {
  return format(`${month}-01`, locale, { month: "long", year: "numeric" });
}

/** The days of the week, starting on Sunday. */
export function listWeekdays(locale: Locale): { short: string; long: string }[] {
  // 3 January 2027 is a Sunday.
  return Array.from({ length: 7 }, (_, index) => {
    const date = `2027-01-0${index + 3}`;
    const long = format(date, locale, { weekday: "long" });
    return { long, short: locale === "ar" ? long.replace(/^ال/, "") : long.slice(0, 3) };
  });
}

/** Shows a time such as "13:00" as "1:00 pm". */
export function formatTime(time: string, locale: Locale): string {
  const [hours, minutes] = time.split(":");
  const hour = Number(hours);
  const half = locale === "ar" ? (hour < 12 ? "ص" : "م") : hour < 12 ? "am" : "pm";
  return `${hour % 12 || 12}:${minutes} ${half}`;
}

/** The working hours for a start time, such as "9:00 am to 5:00 pm". */
export function formatHours(start: string, template: string, locale: Locale): string {
  const end = `${Number(start.slice(0, 2)) + HOURS_PER_DAY}${start.slice(2)}`;
  return fill(template, { from: formatTime(start, locale), to: formatTime(end, locale) });
}

import type { BookingType, Butler, IsoDate, LanguageCode, Settings, TaskId } from "../data/types.ts";
import { checkAvailability, MAX_WORK_DAYS_IN_A_ROW, type Calendar } from "./booking.ts";
import { addDays, isRealDate, kuwaitDate } from "./dates.ts";

export type ButlerFilters = {
  date?: IsoDate;
  type: BookingType;
  gender?: Butler["gender"];
  language?: LanguageCode;
  task?: TaskId;
};

export const languageCodes: LanguageCode[] = ["ar", "en", "fr", "hi", "tl", "ur"];
export const taskIds: TaskId[] = ["driving", "shopping", "delivery", "home", "events", "office"];

type RawParams = Record<string, string | string[] | undefined>;

/** Reads filters from the page address. Values that make no sense are ignored. */
export function parseFilters(params: RawParams): ButlerFilters {
  const oneOf = <T extends string>(name: string, allowed: readonly T[]): T | undefined =>
    allowed.find((value) => value === params[name]);
  const { date } = params;

  return {
    date: typeof date === "string" && isRealDate(date) ? date : undefined,
    type: oneOf("type", ["day", "week"] as const) ?? "day",
    gender: oneOf("gender", ["man", "woman"] as const),
    language: oneOf("language", languageCodes),
    task: oneOf("task", taskIds),
  };
}

/** True if the butler can start on this date at one of the start times. */
export function isFree(
  butlerId: string,
  type: BookingType,
  start: IsoDate,
  calendar: Calendar,
  settings: Settings,
  now: Date,
): boolean {
  return settings.startTimes.some(
    (time) => checkAvailability({ butlerId, type, start, time }, calendar, settings, now).ok,
  );
}

/** False if nobody could book this date, because it is too soon or too far ahead. */
export function isDateOpen(date: IsoDate, settings: Settings, now: Date): boolean {
  return isFree("", "day", date, { days: [], blocked: [] }, settings, now);
}

export function filterButlers(
  butlers: Butler[],
  { date, type, gender, language, task }: ButlerFilters,
  calendar: Calendar,
  settings: Settings,
  now: Date,
): Butler[] {
  return butlers.filter(
    (butler) =>
      (!gender || butler.gender === gender) &&
      (!language || butler.languages.includes(language)) &&
      (!task || butler.taskIds.includes(task)) &&
      (!date || isFree(butler.id, type, date, calendar, settings, now)),
  );
}

export type FreeDate = {
  date: IsoDate;
  /** A one-day booking can start here. */
  day: boolean;
  /** A week can start here. */
  week: boolean;
};

/**
 * Every date from today, with what can start on it. It runs past the last date
 * that can be booked, so a week starting on that date is fully included.
 */
export function listFreeDates(
  butlerId: string,
  calendar: Calendar,
  settings: Settings,
  now: Date,
): FreeDate[] {
  const today = kuwaitDate(now);
  return Array.from({ length: settings.maxDaysAhead + 1 + MAX_WORK_DAYS_IN_A_ROW }, (_, index) => {
    const date = addDays(today, index);
    return {
      date,
      day: isFree(butlerId, "day", date, calendar, settings, now),
      week: isFree(butlerId, "week", date, calendar, settings, now),
    };
  });
}

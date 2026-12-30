// The only place screens get data from. Part 1 reads sample files. In Part 2
// these functions read from Supabase, so they are already async.
import type { Calendar } from "../rules/booking.ts";
import { sampleButlers } from "../sample/butlers.ts";
import { sampleBlockedDates, sampleBookingDays } from "../sample/calendar.ts";
import { sampleReviews } from "../sample/reviews.ts";
import { sampleSettings } from "../sample/settings.ts";
import { sampleTasks } from "../sample/tasks.ts";
import type { Butler, IsoDate, Review, Settings, Task } from "./types.ts";

export async function getButlers(): Promise<Butler[]> {
  return sampleButlers;
}

export async function getButler(id: string): Promise<Butler | null> {
  return sampleButlers.find((butler) => butler.id === id) ?? null;
}

export async function getTasks(): Promise<Task[]> {
  return sampleTasks;
}

export async function getReviews(butlerId: string): Promise<Review[]> {
  return sampleReviews.filter((review) => review.butlerId === butlerId);
}

export async function getSettings(): Promise<Settings> {
  return sampleSettings;
}

/** Booked, rest and away days for all butlers. `today` is the date in Kuwait. */
export async function getCalendar(today: IsoDate): Promise<Calendar> {
  return { days: sampleBookingDays(today), blocked: sampleBlockedDates(today) };
}

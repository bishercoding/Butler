import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Calendar } from "../rules/booking";
import { addDays } from "../rules/dates";
import { averageRatings } from "../rules/reviews";
import { languageCodes, taskIds } from "../rules/search";
import { sampleBookingDays } from "../sample/calendar";
import { publicDatabase } from "./supabase";
import type { Butler, IsoDate, Rating, Review, Settings, Task } from "./types";

// The only place pages get public data from. The answers are kept for about a
// minute, so pages stay fast and changes in the database still show soon.
export const PUBLIC_DATA_TAG = "public-data";

function keepForAMinute() {
  cacheLife("minutes");
  cacheTag(PUBLIC_DATA_TAG);
}

/** Returns the rows, or stops with a clear error. An empty page would hide the problem. */
function rowsOf<T>(
  { data, error }: { data: T; error: { message: string } | null },
  what: string,
): NonNullable<T> {
  if (error || !data) throw new Error(`Could not load ${what}: ${error?.message ?? "no data"}`);
  return data;
}

export async function getButlers(): Promise<Butler[]> {
  "use cache";
  keepForAMinute();
  const rows = rowsOf(
    await publicDatabase
      .from("butlers")
      .select(
        "id, name_en, name_ar, bio_en, bio_ar, gender, languages, years_of_experience, photo_path, butler_tasks (task_id)",
      )
      .order("sort_order"),
    "butlers",
  );
  return rows.map((row) => ({
    id: row.id,
    name: { en: row.name_en, ar: row.name_ar },
    bio: { en: row.bio_en, ar: row.bio_ar },
    gender: row.gender === "man" ? "man" : "woman",
    languages: languageCodes.filter((code) => row.languages.includes(code)),
    taskIds: taskIds.filter((id) => row.butler_tasks.some((item) => item.task_id === id)),
    yearsOfExperience: row.years_of_experience,
    photo: row.photo_path,
    // Private. It will come with a confirmed booking.
    companyPhone: null,
  }));
}

export async function getButler(id: string): Promise<Butler | null> {
  return (await getButlers()).find((butler) => butler.id === id) ?? null;
}

export async function getTasks(): Promise<Task[]> {
  "use cache";
  keepForAMinute();
  const rows = rowsOf(
    await publicDatabase.from("tasks").select("id, name_en, name_ar").order("sort_order"),
    "tasks",
  );
  return rows.flatMap((row) => {
    const id = taskIds.find((item) => item === row.id);
    return id ? [{ id, name: { en: row.name_en, ar: row.name_ar } }] : [];
  });
}

async function getAllReviews(): Promise<Review[]> {
  "use cache";
  keepForAMinute();
  const rows = rowsOf(
    await publicDatabase
      .from("reviews")
      .select("id, butler_id, author_en, author_ar, stars, comment_en, comment_ar")
      .order("created_at", { ascending: false })
      .order("id"),
    "reviews",
  );
  return rows.map((row) => ({
    id: row.id,
    butlerId: row.butler_id,
    author: { en: row.author_en, ar: row.author_ar },
    stars: row.stars,
    comment: { en: row.comment_en, ar: row.comment_ar },
  }));
}

export async function getReviews(butlerId: string): Promise<Review[]> {
  return (await getAllReviews()).filter((review) => review.butlerId === butlerId);
}

/** Average stars by butler id. Butlers without reviews are left out. */
export async function getRatings(): Promise<Partial<Record<string, Rating>>> {
  return averageRatings(await getAllReviews());
}

export async function getSettings(): Promise<Settings> {
  "use cache";
  keepForAMinute();
  const row = rowsOf(await publicDatabase.from("settings").select().single(), "settings");
  return {
    dayPriceFils: row.day_price_fils,
    weekPriceFils: row.week_price_fils,
    overtimeHourFils: row.overtime_hour_fils,
    pricesAreSamples: row.prices_are_samples,
    startTimes: row.start_times,
    maxDaysAhead: row.max_days_ahead,
    minHoursBeforeStart: row.min_hours_before_start,
    freeCancelHours: row.free_cancel_hours,
    holdMinutes: row.hold_minutes,
    officePhone: row.office_phone,
  };
}

/**
 * Busy days for all butlers. `today` is the real date in Kuwait. Days off come
 * from the database. The bookings are still samples, until bookings are shared.
 */
export async function getCalendar(today: IsoDate): Promise<Calendar> {
  "use cache";
  keepForAMinute();
  const rows = rowsOf(
    await publicDatabase.from("blocked_dates").select("butler_id, date").gte("date", addDays(today, -31)),
    "days off",
  );
  return {
    days: sampleBookingDays(today),
    blocked: rows.map((row) => ({ butlerId: row.butler_id, date: row.date })),
  };
}

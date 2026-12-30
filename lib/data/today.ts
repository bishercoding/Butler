import "server-only";
import { io } from "next/cache";
import type { Calendar } from "../rules/booking";
import { kuwaitDate } from "../rules/dates";
import { getDaysOff } from "./index";
import { publicDatabase } from "./supabase";

/** The time and everyone's busy days right now. Use inside <Suspense>. */
export async function getToday(): Promise<{ now: Date; calendar: Calendar }> {
  await io();
  const now = new Date();
  const [blocked, busy] = await Promise.all([getDaysOff(kuwaitDate(now)), publicDatabase.rpc("busy_days")]);
  if (busy.error) throw new Error(`Could not load busy days: ${busy.error.message}`);
  return {
    now,
    calendar: {
      blocked,
      days: busy.data.map((day) => ({
        butlerId: day.butler_id,
        date: day.date,
        kind: day.kind === "rest" ? "rest" : "work",
      })),
    },
  };
}

import "server-only";
import { io } from "next/cache";
import { cookies } from "next/headers";
import type { Calendar } from "../rules/booking";
import { kuwaitDate } from "../rules/dates";
import { CLOCK_COOKIE, parseClockOffset } from "./demo-clock";
import { DAYS_COOKIE, decodeDays } from "./demo-days";
import { getCalendar } from "./index";

type Today = {
  /** Follows the Demo controls. */
  now: Date;
  /** The sample calendar, without this visitor's own demo bookings. */
  officeCalendar: Calendar;
  /** The sample calendar together with this visitor's demo holds and bookings. */
  calendar: Calendar;
};

/** The time and the busy days for this visitor. Use inside <Suspense>. */
export async function getToday(): Promise<Today> {
  const jar = await cookies();
  await io();
  const realNow = new Date();
  const now = new Date(realNow.getTime() + parseClockOffset(jar.get(CLOCK_COOKIE)?.value));
  const officeCalendar = await getCalendar(kuwaitDate(realNow));
  const demoDays = decodeDays(jar.get(DAYS_COOKIE)?.value, now.getTime());
  return { now, officeCalendar, calendar: { ...officeCalendar, days: [...officeCalendar.days, ...demoDays] } };
}

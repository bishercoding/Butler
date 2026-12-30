"use client";

import Link from "next/link";
import { useState } from "react";
import type { Dictionary } from "@/content/en";
import { useBookings, useDemoNow } from "@/lib/data/bookings";
import { formatDate, formatShortDate } from "@/lib/format";
import type { Locale } from "@/lib/i18n";
import type { Calendar } from "@/lib/rules/booking";
import { addDays, kuwaitDate } from "@/lib/rules/dates";
import { type CalendarCell, calendarRow } from "@/lib/rules/office";

const DAYS_SHOWN = 14;
const DAYS_PER_STEP = 7;

const cellStyle: Record<CalendarCell["kind"], string> = {
  free: "text-forest-soft/60",
  booked: "bg-forest font-medium text-cream hover:bg-forest-soft",
  held: "bg-gold",
  rest: "border-2 border-dashed border-bronze/60",
  away: "bg-forest/15",
  sample: "bg-forest/70 text-cream",
};

type Props = {
  locale: Locale;
  butlers: { id: string; name: string }[];
  /** Made-up bookings and days away that fill the demo calendar. */
  sample: Calendar;
  t: Dictionary["admin"];
};

export function OfficeCalendar({ locale, butlers, sample, t }: Props) {
  const state = useBookings();
  const now = useDemoNow();
  const [shift, setShift] = useState(0);
  if (!state || now === undefined) return <p>{t.loading}</p>;

  const today = kuwaitDate(new Date(now));
  const dates = Array.from({ length: DAYS_SHOWN }, (_, index) => addDays(today, shift + index));
  const buttonStyle =
    "min-h-11 rounded-full border border-forest/30 px-5 font-medium hover:bg-sand disabled:opacity-40";

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-bold">{t.calendar.title}</h2>
        <div className="flex gap-2">
          <button type="button" className={buttonStyle} onClick={() => setShift(shift - DAYS_PER_STEP)}>
            {t.calendar.earlier}
          </button>
          <button type="button" className={buttonStyle} disabled={shift === 0} onClick={() => setShift(0)}>
            {t.calendar.now}
          </button>
          <button type="button" className={buttonStyle} onClick={() => setShift(shift + DAYS_PER_STEP)}>
            {t.calendar.later}
          </button>
        </div>
      </div>

      {/* Can be scrolled sideways, also with the keyboard. "relative" keeps the
          hidden date texts inside, so they do not make the page itself wider. */}
      <div role="region" aria-label={t.calendar.title} tabIndex={0} className="relative mt-5 overflow-x-auto pb-2">
        <table className="w-full border-separate border-spacing-1 text-sm">
          <thead>
            <tr>
              <th scope="col" className="sticky start-0 z-1 bg-cream pe-3 text-start font-medium">
                {t.calendar.butler}
              </th>
              {dates.map((date) => (
                <th
                  key={date}
                  scope="col"
                  aria-current={date === today ? "date" : undefined}
                  className="min-w-20 rounded-lg px-1 py-2 font-medium whitespace-nowrap aria-[current=date]:bg-sand"
                >
                  <span aria-hidden="true">{formatShortDate(date, locale)}</span>
                  <span className="sr-only">{formatDate(date, locale)}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {butlers.map((butler) => (
              <tr key={butler.id}>
                <th scope="row" className="sticky start-0 z-1 bg-cream pe-3 text-start text-base font-semibold">
                  {butler.name}
                </th>
                {calendarRow(butler.id, dates, state, sample, now).map((cell, index) => {
                  const style = `flex h-11 items-center justify-center rounded-lg px-1 whitespace-nowrap ${cellStyle[cell.kind]}`;
                  const label = t.calendar.kinds[cell.kind];
                  return (
                    <td key={dates[index]} className="p-0">
                      {cell.kind === "booked" ? (
                        <Link
                          href={`/${locale}/admin/bookings/details?booking=${cell.number}`}
                          aria-label={`${label}, ${cell.number}`}
                          className={style}
                        >
                          {label}
                        </Link>
                      ) : (
                        <span className={style}>{label}</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-sm leading-6 text-forest-soft">{t.calendar.sampleNote}</p>
    </>
  );
}

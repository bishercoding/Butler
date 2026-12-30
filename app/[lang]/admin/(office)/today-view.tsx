"use client";

import Link from "next/link";
import type { Dictionary } from "@/content/en";
import type { BookingInfo } from "@/lib/booking-info";
import { useNow } from "@/lib/data/customer";
import type { Booking } from "@/lib/data/types";
import { fill, formatDate } from "@/lib/format";
import { addDays, kuwaitDate } from "@/lib/rules/dates";
import { visitsOn } from "@/lib/rules/office";
import { BookingRow } from "./booking-row";

type Props = { bookings: Booking[]; waitingIds: number; info: BookingInfo; t: Dictionary["admin"] };

export function TodayView({ bookings, waitingIds, info, t }: Props) {
  const now = useNow();
  if (now === undefined) return <p>{t.loading}</p>;

  const today = kuwaitDate(new Date(now));
  const tomorrow = addDays(today, 1);
  const lists = [
    { title: t.today, date: today, items: visitsOn(bookings, today), empty: t.noVisits },
    { title: t.tomorrow, date: tomorrow, items: visitsOn(bookings, tomorrow), empty: t.noVisits },
    { title: t.problems, date: null, items: bookings.filter((item) => item.status === "needs-choice"), empty: t.noProblems },
  ];

  return (
    <div className="grid gap-12">
      {lists.map(({ title, date, items, empty }) => (
        <section key={title}>
          <h2 className="font-display text-2xl font-bold">{title}</h2>
          {date && <p className="mt-1 text-forest-soft">{formatDate(date, info.locale)}</p>}
          {items.length === 0 ? (
            <p className="mt-4">{empty}</p>
          ) : (
            <ul className="mt-4 divide-y divide-forest/15 border-y border-forest/15">
              {items.map((booking) => (
                <BookingRow key={booking.id} booking={booking} info={info} now={now} />
              ))}
            </ul>
          )}
        </section>
      ))}
      <section>
        <h2 className="font-display text-2xl font-bold">{t.idsTitle}</h2>
        <p className="mt-4">{waitingIds > 0 ? fill(t.idsWaiting, { count: waitingIds }) : t.noIds}</p>
        <Link href={`/${info.locale}/admin/ids`} className="inline-flex min-h-11 items-center font-medium underline underline-offset-4">
          {t.openIds}
        </Link>
      </section>
    </div>
  );
}

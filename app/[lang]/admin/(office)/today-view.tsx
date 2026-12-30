"use client";

import type { Dictionary } from "@/content/en";
import type { BookingInfo } from "@/lib/booking-info";
import { useAccount } from "@/lib/data/account";
import { useBookings, useDemoNow } from "@/lib/data/bookings";
import { fill, formatDate } from "@/lib/format";
import { addDays, kuwaitDate } from "@/lib/rules/dates";
import { visitsOn } from "@/lib/rules/office";
import { BookingRow } from "./booking-row";

export function TodayView({ info, t }: { info: BookingInfo; t: Dictionary["admin"] }) {
  const account = useAccount();
  const state = useBookings();
  const now = useDemoNow();
  if (!account || !state || now === undefined) return <p>{t.loading}</p>;

  const today = kuwaitDate(new Date(now));
  const days = [
    { title: t.today, date: today },
    { title: t.tomorrow, date: addDays(today, 1) },
  ];
  const waiting = account.idCheck?.status === "waiting" ? account.customer : null;

  return (
    <div className="grid gap-12">
      {days.map(({ title, date }) => {
        const visits = visitsOn(state.bookings, date);
        return (
          <section key={title}>
            <h2 className="font-display text-2xl font-bold">{title}</h2>
            <p className="mt-1 text-forest-soft">{formatDate(date, info.locale)}</p>
            {visits.length === 0 ? (
              <p className="mt-4">{t.noVisits}</p>
            ) : (
              <ul className="mt-4 divide-y divide-forest/15 border-y border-forest/15">
                {visits.map((booking) => (
                  <BookingRow key={booking.number} booking={booking} info={info} now={now} t={t} />
                ))}
              </ul>
            )}
          </section>
        );
      })}
      <section>
        <h2 className="font-display text-2xl font-bold">{t.ids}</h2>
        {waiting ? (
          <p className="mt-4 leading-7">
            <strong className="font-semibold">{fill(t.idWaiting, { name: waiting.name })}</strong> {t.idNote}
          </p>
        ) : (
          <p className="mt-4">{t.noIds}</p>
        )}
      </section>
    </div>
  );
}

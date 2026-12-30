"use client";

import Link from "next/link";
import { bookingDates } from "@/components/booking-view";
import { Portrait } from "@/components/portrait";
import type { BookingInfo } from "@/lib/booking-info";
import { useAccount } from "@/lib/data/account";
import { useBookings, useDemoNow } from "@/lib/data/bookings";
import { formatHours } from "@/lib/format";
import { bookingPhase, sortBookings } from "@/lib/rules/my-bookings";

export function BookingList({ info }: { info: BookingInfo }) {
  const { locale, t } = info;
  const account = useAccount();
  const state = useBookings();
  const now = useDemoNow();
  if (!account || !state || now === undefined) return <p className="mt-8">{t.loading}</p>;

  if (!account.signedIn) return <Empty text={t.signIn} href={`/${locale}/account`} action={t.signInAction} />;
  const own = state.bookings.filter((booking) => booking.customerPhone === account.customer?.phone);
  if (own.length === 0) return <Empty text={t.none} href={`/${locale}/butlers`} action={t.browse} />;

  const { coming, past } = sortBookings(own, now);
  const groups = [
    { title: t.coming, bookings: coming, empty: t.noneComing },
    { title: t.past, bookings: past, empty: t.nonePast },
  ];

  return groups.map(({ title, bookings, empty }) => (
    <section key={title} className="mt-10">
      <h2 className="font-display text-2xl font-bold">{title}</h2>
      {bookings.length === 0 && <p className="mt-3 text-forest-soft">{empty}</p>}
      <ul className="mt-4 grid gap-3">
        {bookings.map((booking) => {
          const { name } = info.butlers[booking.butlerId];
          return (
            <li key={booking.number}>
              <Link
                href={`/${locale}/bookings/details?booking=${booking.number}`}
                className="flex items-center gap-4 rounded-3xl border border-forest/15 bg-white/50 p-4 hover:border-forest"
              >
                <Portrait name={name} className="h-20 w-16 text-3xl" />
                <span className="min-w-0">
                  <span className="block font-display text-xl font-bold">{name}</span>
                  <span className="block">{bookingDates(booking, info)}</span>
                  <span className="block text-forest-soft">{formatHours(booking.time, t.hours, locale)}</span>
                  <span className="mt-1 block text-sm font-medium text-bronze">
                    {t.phase[bookingPhase(booking, now)]} <span dir="ltr">{booking.number}</span>
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  ));
}

function Empty({ text, href, action }: { text: string; href: string; action: string }) {
  return (
    <>
      <p className="mt-6 text-lg leading-8">{text}</p>
      <Link
        href={href}
        className="mt-5 inline-flex min-h-12 items-center rounded-full bg-forest px-7 font-medium text-cream hover:bg-forest-soft"
      >
        {action}
      </Link>
    </>
  );
}

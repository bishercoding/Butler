"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { Dictionary } from "@/content/en";
import { useAccount } from "@/lib/data/account";
import { useBookings } from "@/lib/data/bookings";
import { fill, formatDate, formatHours } from "@/lib/format";
import type { Locale } from "@/lib/i18n";
import { bookingDays } from "@/lib/rules/booking";
import { formatKwd } from "@/lib/rules/money";

type Props = {
  locale: Locale;
  /** Butler names by id. */
  names: Record<string, string>;
  hours: string;
  to: string;
  labels: Dictionary["book"]["form"]["done"];
  t: Dictionary["book"]["confirmed"];
};

export function Confirmation({ locale, names, hours, to, labels, t }: Props) {
  const number = useSearchParams().get("booking");
  const account = useAccount();
  const state = useBookings();
  if (!state || !account) return <p>{t.loading}</p>;

  // Only show a booking to the customer who made it.
  const booking = state.bookings.find(
    (item) => item.number === number && account.signedIn && item.customerPhone === account.customer?.phone,
  );
  const browse = (
    <Link
      href={`/${locale}/butlers`}
      className="mt-8 inline-flex min-h-12 items-center rounded-full bg-forest px-7 font-medium text-cream hover:bg-forest-soft"
    >
      {t.browse}
    </Link>
  );
  if (!booking) {
    return (
      <>
        <h1 className="text-lg leading-8">{t.missing}</h1>
        {browse}
      </>
    );
  }

  const { butlerId, type, start, time, address } = booking;
  const lastDay = bookingDays(butlerId, type, start).findLast((day) => day.kind === "work")!.date;
  const { area, block, street, building } = address;
  const rows = [
    [t.butler, names[butlerId]],
    [labels.dates, formatDate(start, locale) + (type === "week" ? ` ${to} ${formatDate(lastDay, locale)}` : "")],
    [labels.hours, formatHours(time, hours, locale)],
    [labels.address, fill(labels.addressLine, { area, block, street, building })],
    [labels.total, formatKwd(booking.priceFils, locale)],
    [t.payment, t.notCollected],
  ];

  return (
    <>
      <h1 className="font-display text-4xl font-bold leading-tight sm:text-5xl">{t.title}</h1>
      <p className="mt-6 rounded-3xl bg-forest p-6 text-cream">
        <span className="block text-sm">{t.number}</span>
        <span dir="ltr" className="font-display text-3xl font-bold tabular-nums text-gold">
          {booking.number}
        </span>
      </p>
      <dl className="mt-4 divide-y divide-forest/15">
        {rows.map(([name, value]) => (
          <div key={name} className="py-4">
            <dt className="text-sm text-forest-soft">{name}</dt>
            <dd className="mt-0.5 leading-7 wrap-anywhere">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 rounded-xl border border-bronze/50 bg-gold/20 px-4 py-3 text-sm leading-6">{t.demo}</p>
      {browse}
    </>
  );
}

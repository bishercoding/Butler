"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type { Dictionary } from "@/content/en";
import { useAccount } from "@/lib/data/account";
import { useBookings, useDemoNow, useHolder } from "@/lib/data/bookings";
import { fill } from "@/lib/format";
import { calendarFor, findHold } from "@/lib/rules/hold";
import { isFree } from "@/lib/rules/search";
import type { BookingFormProps } from "./booking-form";

type Props = Pick<BookingFormProps, "dates" | "office"> & {
  confirmedHref: string;
  /** Shown when someone else has these dates. */
  taken: ReactNode;
  t: Dictionary["book"];
  children: ReactNode;
};

/** Shows the form only while nobody else has these dates. */
export function TakenCheck({ dates, office, confirmedHref, taken, t, children }: Props) {
  const account = useAccount();
  const state = useBookings();
  const holder = useHolder();
  const now = useDemoNow();
  if (!state || !holder || now === undefined) return <p className="mt-8">{t.loading}</p>;

  const { butlerId, type, start } = dates;
  const booked = state.bookings.find(
    (booking) =>
      booking.butlerId === butlerId &&
      booking.type === type &&
      booking.start === start &&
      booking.customerPhone === account?.customer?.phone,
  );
  if (booked) {
    return (
      <section className="mt-6 rounded-3xl bg-sand p-6">
        <h2 className="font-display text-2xl font-bold">{t.already.title}</h2>
        <p className="mt-2 leading-7">{fill(t.already.text, { number: booked.number })}</p>
        <Link
          href={`${confirmedHref}?booking=${booked.number}`}
          className="mt-5 inline-flex min-h-12 items-center rounded-full bg-forest px-7 font-medium text-cream hover:bg-forest-soft"
        >
          {t.already.action}
        </Link>
      </section>
    );
  }

  // The 12-hour rule counts from the moment a hold began.
  const hold = findHold(state, holder, dates);
  const checkedAt = hold && hold.endsAt > now ? hold.heldAt : now;
  const calendar = calendarFor(holder, state, office.calendar, now);
  if (!isFree(butlerId, type, start, calendar, office.settings, new Date(checkedAt))) {
    return <div role="alert">{taken}</div>;
  }
  return children;
}

"use client";

import Link from "next/link";
import { type ReactNode, useEffect, useState } from "react";
import type { Dictionary } from "@/content/en";
import { getBusyDays, useCustomer, useNow } from "@/lib/data/customer";
import type { BookingDay } from "@/lib/data/types";
import { fill } from "@/lib/format";
import { bookingDays } from "@/lib/rules/booking";
import { isFree } from "@/lib/rules/search";
import type { BookingFormProps } from "./booking-form";

const CHECK_EVERY_MS = 15_000;

type Props = Pick<BookingFormProps, "dates" | "office" | "taken"> & {
  bookingHref: string;
  t: Dictionary["book"];
  children: ReactNode;
};

/** Shows the form only while nobody else has these dates. The database checks again later. */
export function TakenCheck({ dates, office, bookingHref, taken, t, children }: Props) {
  const customer = useCustomer();
  const now = useNow();
  const [busy, setBusy] = useState<BookingDay[]>();

  useEffect(() => {
    let active = true;
    const check = async () => {
      const days = await getBusyDays();
      if (active && days) setBusy(days);
    };
    void check();
    const timer = setInterval(check, CHECK_EVERY_MS);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  if (!customer || now === undefined || !busy) return <p className="mt-8">{t.loading}</p>;

  const { butlerId, type, start } = dates;
  const booked = customer.bookings.find(
    (item) => item.butlerId === butlerId && item.type === type && item.start === start && item.days.length > 0,
  );
  if (booked) {
    return (
      <section className="mt-6 rounded-3xl bg-sand p-6">
        <h2 className="font-display text-2xl font-bold">{t.already.title}</h2>
        <p className="mt-2 leading-7">{fill(t.already.text, { number: booked.number })}</p>
        <Link
          href={`${bookingHref}?booking=${booked.number}`}
          className="mt-5 inline-flex min-h-12 items-center rounded-full bg-forest px-7 font-medium text-cream hover:bg-forest-soft"
        >
          {t.already.action}
        </Link>
      </section>
    );
  }

  const { hold } = customer;
  if (hold?.butlerId === butlerId && hold.type === type && hold.start === start) return children;

  // A hold on other dates ends when these dates are held, so it does not count.
  const own = new Set(hold ? bookingDays(hold.butlerId, hold.type, hold.start).map((day) => day.butlerId + day.date) : []);
  const calendar = { ...office.calendar, days: busy.filter((day) => !own.has(day.butlerId + day.date)) };
  if (!isFree(butlerId, type, start, calendar, office.settings, new Date(now))) return <div role="alert">{taken}</div>;
  return children;
}

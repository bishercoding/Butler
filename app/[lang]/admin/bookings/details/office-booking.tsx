"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BookingFacts } from "@/components/booking-view";
import type { Dictionary } from "@/content/en";
import type { BookingInfo } from "@/lib/booking-info";
import { useBookings, useDemoNow } from "@/lib/data/bookings";
import { bookingPhase } from "@/lib/rules/my-bookings";
import { endedWorkDays, overtimeOf } from "@/lib/rules/office";
import { OvertimeForm } from "./overtime-form";

export function OfficeBooking({ info, t }: { info: BookingInfo; t: Dictionary["admin"] }) {
  const number = useSearchParams().get("booking");
  const state = useBookings();
  const now = useDemoNow();
  if (!state || now === undefined) return <p>{t.loading}</p>;

  const booking = state.bookings.find((item) => item.number === number);
  const overtime = booking && overtimeOf(state, booking.number);

  return (
    <>
      <Link href={`/${info.locale}/admin/bookings`} className="inline-flex min-h-11 items-center underline underline-offset-4">
        {t.back}
      </Link>
      {!booking || !overtime ? (
        <p className="mt-4 text-lg">{t.missing}</p>
      ) : (
        <div className="mt-2 grid gap-10 lg:grid-cols-[1fr_24rem] lg:gap-16">
          <div>
            <h2 dir="ltr" className="font-display text-3xl font-bold tabular-nums rtl:text-right">
              {booking.number}
            </h2>
            <p className="mt-1 font-medium text-bronze">{info.t.phase[bookingPhase(booking, now)]}</p>
            <dl className="mt-4 border-b border-forest/15 py-4">
              <dt className="text-sm text-forest-soft">{t.customer}</dt>
              <dd className="mt-0.5 leading-7 wrap-anywhere">
                {booking.customerName || t.noName}
                <br />
                <span dir="ltr" className="tabular-nums">
                  +965 {booking.customerPhone.slice(0, 4)} {booking.customerPhone.slice(4)}
                </span>
              </dd>
            </dl>
            <BookingFacts booking={booking} overtime={overtime} info={info} />
          </div>
          <OvertimeForm
            key={booking.number}
            bookingNumber={booking.number}
            days={endedWorkDays(booking, now)}
            entries={overtime.entries}
            info={info}
            t={t.overtime}
          />
        </div>
      )}
    </>
  );
}

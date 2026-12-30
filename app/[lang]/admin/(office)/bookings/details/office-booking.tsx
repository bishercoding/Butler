"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BookingFacts } from "@/components/booking-view";
import type { Dictionary } from "@/content/en";
import type { BookingInfo } from "@/lib/booking-info";
import { useNow } from "@/lib/data/customer";
import type { Booking } from "@/lib/data/types";
import { bookingPhase } from "@/lib/rules/my-bookings";
import { endedWorkDays } from "@/lib/rules/office";
import { BookingChanges } from "./office-actions";
import { OvertimeForm } from "./overtime-form";

type Props = { bookings: Booking[]; info: BookingInfo; t: Dictionary["admin"] };

export function OfficeBooking({ bookings, info, t }: Props) {
  const number = useSearchParams().get("booking");
  const now = useNow();
  if (now === undefined) return <p>{t.loading}</p>;

  const booking = bookings.find((item) => item.number === number);

  return (
    <>
      <Link href={`/${info.locale}/admin/bookings`} className="inline-flex min-h-11 items-center underline underline-offset-4">
        {t.back}
      </Link>
      {!booking ? (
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
                {booking.customerName}
                <br />
                <span dir="ltr" className="tabular-nums">
                  +965 {booking.customerPhone.slice(0, 4)} {booking.customerPhone.slice(4)}
                </span>
              </dd>
            </dl>
            <BookingFacts booking={booking} info={info} />
          </div>
          <div className="grid gap-5 self-start">
            <BookingChanges booking={booking} now={now} locale={info.locale} t={t} />
            {!booking.status.startsWith("cancelled") && (
              <OvertimeForm booking={booking} days={endedWorkDays(booking, now)} info={info} t={t} />
            )}
          </div>
        </div>
      )}
    </>
  );
}

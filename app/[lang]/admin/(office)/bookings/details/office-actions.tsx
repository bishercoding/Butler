"use client";

import { type FormEvent, useState } from "react";
import { officeButton, officeField, officeLink, SaveMessage, useOfficeAction } from "@/components/office-form";
import type { Dictionary } from "@/content/en";
import { cancelForCustomer, markAbsent } from "@/lib/data/office-save";
import type { Booking } from "@/lib/data/types";
import { fill, formatDate } from "@/lib/format";
import type { Locale } from "@/lib/i18n";
import { kuwaitDate } from "@/lib/rules/dates";
import { bookingStart, workDays } from "@/lib/rules/my-bookings";

type Props = { booking: Booking; now: number; locale: Locale; t: Dictionary["admin"] };

/** Marks the butler absent, or cancels for the customer. */
export function BookingChanges({ booking, now, locale, t: admin }: Props) {
  const t = admin.actions;
  const { busy, result, run } = useOfficeAction();
  const [asking, setAsking] = useState(false);
  const today = kuwaitDate(new Date(now));
  const daysLeft = workDays(booking).filter((date) => date >= today);
  const canCancel = ["confirmed", "needs-choice"].includes(booking.status) && now < bookingStart(booking);

  function submitAbsence(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const from = String(new FormData(event.currentTarget).get("from"));
    void run(() => markAbsent(booking.id, from));
  }

  return (
    <>
      {booking.absentFrom && (
        <p className="rounded-3xl border-2 border-bronze bg-gold/20 p-6 leading-7">
          {fill(t.waiting, { date: formatDate(booking.absentFrom, locale) })}
        </p>
      )}
      {booking.status === "confirmed" && daysLeft.length > 0 && (
        <form onSubmit={submitAbsence} className="rounded-3xl bg-sand p-6">
          <h2 className="font-display text-2xl font-bold">{t.absentTitle}</h2>
          <p className="mt-2 text-sm leading-6 text-forest-soft">{t.absentText}</p>
          <label className="mt-4 block text-sm font-medium">
            {t.absentFrom}
            <select name="from" className={`${officeField} h-12`}>
              {daysLeft.map((date) => (
                <option key={date} value={date}>
                  {formatDate(date, locale)}
                </option>
              ))}
            </select>
          </label>
          <button disabled={busy} className={`${officeButton} mt-4`}>
            {t.absent}
          </button>
        </form>
      )}
      {canCancel && (
        <section className="rounded-3xl bg-sand p-6">
          <h2 className="font-display text-2xl font-bold">{t.cancelTitle}</h2>
          <p className="mt-2 text-sm leading-6 text-forest-soft">{t.cancelText}</p>
          {asking ? (
            <div className="mt-3">
              <p className="font-medium">{fill(t.sure, { number: booking.number })}</p>
              <button type="button" disabled={busy} onClick={() => run(() => cancelForCustomer(booking.id))} className={`${officeButton} mt-3`}>
                {t.cancel}
              </button>
            </div>
          ) : (
            <button type="button" onClick={() => setAsking(true)} className={`${officeLink} mt-2`}>
              {t.cancel}
            </button>
          )}
        </section>
      )}
      <SaveMessage result={result} t={admin} />
    </>
  );
}

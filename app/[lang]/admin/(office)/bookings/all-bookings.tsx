"use client";

import { useState } from "react";
import type { Dictionary } from "@/content/en";
import type { BookingInfo } from "@/lib/booking-info";
import { useNow } from "@/lib/data/customer";
import type { Booking } from "@/lib/data/types";
import { fill } from "@/lib/format";
import { type BookingPhase, bookingPhase, sortBookings } from "@/lib/rules/my-bookings";
import { searchBookings } from "@/lib/rules/office";
import { BookingRow } from "../booking-row";

const fieldStyle = "mt-1.5 h-12 w-full rounded-xl border border-forest/40 bg-white/60 px-4";
const phases: BookingPhase[] = ["coming", "running", "needs-choice", "finished", "cancelled", "cancelled-late", "held"];

type Props = { bookings: Booking[]; info: BookingInfo; t: Dictionary["admin"] };

export function AllBookings({ bookings, info, t }: Props) {
  const now = useNow();
  const [text, setText] = useState("");
  const [phase, setPhase] = useState<BookingPhase | "">("");
  if (now === undefined) return <p>{t.loading}</p>;

  const { coming, past } = sortBookings(searchBookings(bookings, text), now);
  const found = [...coming, ...past].filter((booking) => !phase || bookingPhase(booking, now) === phase);

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
        <label className="block text-sm font-medium">
          {t.search}
          <input type="search" value={text} onChange={(event) => setText(event.target.value)} className={fieldStyle} />
        </label>
        <label className="block text-sm font-medium">
          {t.status}
          <select value={phase} onChange={(event) => setPhase(event.target.value as BookingPhase | "")} className={fieldStyle}>
            <option value="">{t.allStatuses}</option>
            {phases.map((item) => (
              <option key={item} value={item}>
                {info.t.phase[item]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <h2 aria-live="polite" className="mt-8 text-lg font-semibold">
        {fill(t.found, { count: found.length })}
      </h2>
      {bookings.length === 0 ? (
        <p className="mt-3">{t.noBookings}</p>
      ) : (
        <ul className="mt-3 divide-y divide-forest/15 border-y border-forest/15">
          {found.map((booking) => (
            <BookingRow key={booking.id} booking={booking} info={info} now={now} />
          ))}
        </ul>
      )}
    </>
  );
}

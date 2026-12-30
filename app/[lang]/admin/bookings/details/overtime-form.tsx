"use client";

import { type FormEvent, useState } from "react";
import type { Dictionary } from "@/content/en";
import type { BookingInfo } from "@/lib/booking-info";
import { saveOvertime } from "@/lib/data/bookings";
import type { Overtime } from "@/lib/data/types";
import { fill, formatDate } from "@/lib/format";
import { westernDigits } from "@/lib/rules/account";
import { formatKwd } from "@/lib/rules/money";
import { MAX_OVERTIME_HOURS, type OvertimeProblem } from "@/lib/rules/office";

type Props = {
  bookingNumber: string;
  /** Work days that have ended. */
  days: string[];
  entries: Overtime[];
  info: BookingInfo;
  t: Dictionary["admin"]["overtime"];
};

const fieldStyle = "mt-1.5 h-12 w-full rounded-xl border border-forest/40 bg-cream px-4";

export function OvertimeForm({ bookingNumber, days, entries, info, t }: Props) {
  const { locale, settings } = info;
  const [result, setResult] = useState<OvertimeProblem | "saved" | null>(null);
  const max = MAX_OVERTIME_HOURS;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const typed = westernDigits(String(data.get("hours"))).trim();
    // Removing has its own button, so 0 or an empty box is a mistake here.
    const hours = Number(typed) || NaN;
    setResult((await saveOvertime({ bookingNumber, date: String(data.get("date")), hours }, settings)) ?? "saved");
  }

  async function remove(date: string) {
    await saveOvertime({ bookingNumber, date, hours: 0 }, settings);
    setResult(null);
  }

  return (
    <section className="self-start rounded-3xl bg-sand p-6">
      <h2 className="font-display text-2xl font-bold">{t.title}</h2>
      <p className="mt-2 text-sm leading-6 text-forest-soft">
        {fill(t.text, { max, price: formatKwd(settings.overtimeHourFils, locale) })}
      </p>
      {days.length === 0 ? (
        <p className="mt-4 leading-7">{t.none}</p>
      ) : (
        <form onSubmit={submit} noValidate className="mt-5">
          <label className="block text-sm font-medium">
            {t.date}
            <select name="date" defaultValue={days.at(-1)} className={fieldStyle}>
              {days.map((date) => (
                <option key={date} value={date}>
                  {formatDate(date, locale)}
                </option>
              ))}
            </select>
          </label>
          <label className="mt-4 block text-sm font-medium">
            {t.hours}
            <input
              name="hours"
              inputMode="numeric"
              autoComplete="off"
              defaultValue="1"
              aria-invalid={result !== null && result !== "saved"}
              aria-describedby="overtime-result"
              className={`${fieldStyle} aria-invalid:border-2 aria-invalid:border-red-800`}
            />
          </label>
          <p
            id="overtime-result"
            aria-live="polite"
            className={`mt-2 font-medium empty:hidden ${result === "saved" ? "" : "text-red-800"}`}
          >
            {result && (result === "saved" ? t.saved : fill(t.problems[result], { max }))}
          </p>
          <button className="mt-4 min-h-12 w-full rounded-full bg-forest px-7 font-medium text-cream hover:bg-forest-soft">
            {t.save}
          </button>
        </form>
      )}
      {entries.length > 0 && (
        <ul className="mt-5 divide-y divide-forest/15 border-t border-forest/15">
          {entries.map((entry) => (
            <li key={entry.date} className="flex items-center justify-between gap-3 py-2">
              <span>
                <span className="block">{formatDate(entry.date, locale)}</span>
                <span className="text-sm text-forest-soft">
                  {fill(t.hoursShort, { hours: entry.hours })} · {formatKwd(entry.priceFils, locale)}
                </span>
              </span>
              <button
                type="button"
                aria-label={`${t.remove}: ${formatDate(entry.date, locale)}`}
                onClick={() => remove(entry.date)}
                className="min-h-11 font-medium underline underline-offset-4"
              >
                {t.remove}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

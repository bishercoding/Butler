"use client";

import type { FormEvent } from "react";
import { officeButton, officeField, officeLink, SaveMessage, useOfficeAction } from "@/components/office-form";
import type { Dictionary } from "@/content/en";
import { setDayOff } from "@/lib/data/office-save";
import type { OfficeButler } from "@/lib/data/office-types";
import { formatDate } from "@/lib/format";
import type { Locale } from "@/lib/i18n";

type Props = { butlerId: string; days: OfficeButler["daysOff"]; locale: Locale; t: Dictionary["admin"] };

export function DaysOff({ butlerId, days, locale, t: admin }: Props) {
  const t = admin.butlers;
  const { busy, result, run } = useOfficeAction();

  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void run(() => setDayOff(butlerId, String(form.get("date")), true, String(form.get("reason"))));
  }

  return (
    <section className="self-start rounded-3xl bg-sand p-6">
      <h2 className="font-display text-2xl font-bold">{t.daysOff}</h2>
      {days.length === 0 && <p className="mt-3">{t.noDaysOff}</p>}
      <ul className="mt-2 divide-y divide-forest/15">
        {days.map((day) => (
          <li key={day.date} className="flex items-center justify-between gap-3 py-1.5">
            <span>
              <span className="block">{formatDate(day.date, locale)}</span>
              <span className="text-sm text-forest-soft">{day.reason}</span>
            </span>
            <button
              type="button"
              disabled={busy}
              aria-label={`${t.remove}: ${formatDate(day.date, locale)}`}
              onClick={() => run(() => setDayOff(butlerId, day.date, false, ""))}
              className={officeLink}
            >
              {t.remove}
            </button>
          </li>
        ))}
      </ul>
      <form onSubmit={add} className="mt-4 grid gap-4 border-t border-forest/15 pt-4">
        <label className="block text-sm font-medium">
          {t.date}
          <input type="date" name="date" required className={`${officeField} h-12`} />
        </label>
        <label className="block text-sm font-medium">
          {t.reason}
          <input name="reason" maxLength={200} className={`${officeField} h-12`} />
        </label>
        <button disabled={busy} className={officeButton}>
          {t.addDay}
        </button>
      </form>
      <SaveMessage result={result} t={admin} problems={{ booked: t.booked }} />
    </section>
  );
}

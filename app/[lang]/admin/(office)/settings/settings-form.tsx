"use client";

import { startTransition, useActionState } from "react";
import { officeButton, officeField, SaveMessage } from "@/components/office-form";
import type { Dictionary } from "@/content/en";
import { saveSettings } from "@/lib/data/office-save";
import type { Settings, Task } from "@/lib/data/types";

type Props = { settings: Settings; tasks: Task[]; t: Dictionary["admin"] };

const kwd = (fils: number) => (fils / 1000).toFixed(3);

export function SettingsForm({ settings, tasks, t: admin }: Props) {
  const t = admin.settings;
  const [result, action, saving] = useActionState(saveSettings, null);

  const input = (name: string, label: string, value: string | number, more: object = {}) => (
    <label key={name} className="block font-medium">
      {label}
      <input name={name} defaultValue={value} dir="ltr" required maxLength={80} className={`${officeField} h-12 rtl:text-right`} {...more} />
    </label>
  );

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        startTransition(() => action(form));
      }}
      className="grid max-w-3xl gap-10"
    >
      <section>
        <h2 className="font-display text-2xl font-bold">{t.prices}</h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-3">
          {input("day", t.day, kwd(settings.dayPriceFils), { inputMode: "decimal" })}
          {input("week", t.week, kwd(settings.weekPriceFils), { inputMode: "decimal" })}
          {input("overtime", t.overtime, kwd(settings.overtimeHourFils), { inputMode: "decimal" })}
        </div>
        <label className="mt-4 flex min-h-11 items-center gap-2.5 font-medium">
          <input type="checkbox" name="samples" defaultChecked={settings.pricesAreSamples} className="size-5 accent-forest" />
          {t.samples}
        </label>
        <p className="text-sm text-forest-soft">{t.note}</p>
      </section>
      <section>
        <h2 className="font-display text-2xl font-bold">{t.rules}</h2>
        <div className="mt-4 grid items-end gap-5 sm:grid-cols-2">
          {input("startTimes", t.startTimes, settings.startTimes.join(", "), { maxLength: 200 })}
          {input("maxDaysAhead", t.maxDaysAhead, settings.maxDaysAhead, { inputMode: "numeric" })}
          {input("minHours", t.minHours, settings.minHoursBeforeStart, { inputMode: "numeric" })}
          {input("freeCancel", t.freeCancel, settings.freeCancelHours, { inputMode: "numeric" })}
          {input("hold", t.hold, settings.holdMinutes, { inputMode: "numeric" })}
          {input("officePhone", t.officePhone, settings.officePhone ?? "", { inputMode: "numeric", required: false })}
        </div>
      </section>
      <section>
        <h2 className="font-display text-2xl font-bold">{t.tasks}</h2>
        <div className="mt-4 grid grid-cols-2 gap-x-5 gap-y-4">
          {tasks.flatMap((task) => [
            input(`${task.id}-en`, t.english, task.name.en),
            input(`${task.id}-ar`, t.arabic, task.name.ar, { dir: "rtl" }),
          ])}
        </div>
      </section>
      <div>
        <button disabled={saving} className={officeButton}>
          {saving ? admin.saving : admin.save}
        </button>
        <SaveMessage result={result} t={admin} />
      </div>
    </form>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { startTransition as startSaving, useActionState } from "react";
import { officeButton, officeField, SaveMessage } from "@/components/office-form";
import type { Dictionary } from "@/content/en";
import { saveButler } from "@/lib/data/office-save";
import type { OfficeButler, SaveState } from "@/lib/data/office-types";
import type { TaskId } from "@/lib/data/types";
import { fill } from "@/lib/format";
import type { Locale } from "@/lib/i18n";
import { languageCodes } from "@/lib/rules/search";

type Props = {
  /** Empty when adding a new butler. */
  butler?: OfficeButler;
  tasks: { id: TaskId; name: string }[];
  locale: Locale;
  labels: Dictionary["butlers"];
  t: Dictionary["admin"];
};

const boxStyle = "flex min-h-11 items-center gap-2.5";

export function ButlerForm({ butler, tasks, locale, labels, t: admin }: Props) {
  const t = admin.butlers;
  const router = useRouter();
  const [result, action, saving] = useActionState(async (previous: SaveState, form: FormData) => {
    const answer = await saveButler(previous, form);
    if (answer?.ok && !butler) router.push(`/${locale}/admin/butlers`);
    return answer;
  }, null);

  const input = (name: string, label: string, value: string | number | null | undefined, more: object = {}) => (
    <label className="block font-medium">
      {label}
      <input name={name} defaultValue={value ?? ""} maxLength={80} className={`${officeField} h-12`} {...more} />
    </label>
  );
  const bio = (name: string, label: string, value: string | undefined, dir: "ltr" | "rtl") => (
    <label className="block font-medium">
      {label}
      <textarea name={name} dir={dir} rows={3} maxLength={400} defaultValue={value} className={`${officeField} py-3`} />
    </label>
  );

  return (
    // onSubmit keeps the typed answers if saving fails. A plain form action would clear them.
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        startSaving(() => action(form));
      }}
      className="grid gap-5"
    >
      <h2 className="font-display text-2xl font-bold">
        {butler ? fill(t.edit, { name: locale === "ar" ? butler.nameAr : butler.nameEn }) : t.add}
      </h2>
      <input type="hidden" name="id" value={butler?.id ?? ""} />
      <div className="grid gap-5 sm:grid-cols-2">
        {input("nameEn", t.nameEn, butler?.nameEn, { required: true, dir: "ltr" })}
        {input("nameAr", t.nameAr, butler?.nameAr, { required: true, dir: "rtl" })}
      </div>
      {bio("bioEn", t.bioEn, butler?.bioEn, "ltr")}
      {bio("bioAr", t.bioAr, butler?.bioAr, "rtl")}
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block font-medium">
          {t.gender}
          <select name="gender" defaultValue={butler?.gender ?? "man"} className={`${officeField} h-12`}>
            <option value="man">{labels.gender.man}</option>
            <option value="woman">{labels.gender.woman}</option>
          </select>
        </label>
        {input("years", t.years, butler?.years ?? 1, { inputMode: "numeric", required: true })}
      </div>
      <fieldset>
        <legend className="font-medium">{t.languages}</legend>
        <div className="mt-1 grid grid-cols-2 gap-x-4 sm:grid-cols-3">
          {languageCodes.map((code) => (
            <label key={code} className={boxStyle}>
              <input type="checkbox" name="languages" value={code} defaultChecked={butler?.languages.includes(code)} className="size-5 accent-forest" />
              {labels.languages[code]}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="font-medium">{t.tasks}</legend>
        <div className="mt-1 grid gap-x-4 sm:grid-cols-2">
          {tasks.map((task) => (
            <label key={task.id} className={boxStyle}>
              <input type="checkbox" name="tasks" value={task.id} defaultChecked={butler?.taskIds.includes(task.id)} className="size-5 accent-forest" />
              {task.name}
            </label>
          ))}
        </div>
      </fieldset>
      {input("phone", t.phone, butler?.phone, { inputMode: "numeric", dir: "ltr" })}
      <div className="grid gap-5 sm:grid-cols-2">
        {input("plate", t.plate, butler?.plate, { dir: "ltr" })}
        {input("insurance", t.insurance, butler?.insuranceEndsOn, { type: "date" })}
      </div>
      <label className="block font-medium">
        {t.photo}
        <input type="file" name="photo" accept="image/jpeg,image/png,image/webp" className="mt-1.5 block w-full" />
      </label>
      <label className={`${boxStyle} font-medium`}>
        <input type="checkbox" name="active" defaultChecked={butler?.active ?? true} className="size-5 accent-forest" />
        {t.active}
      </label>
      <div>
        <button disabled={saving} className={officeButton}>
          {saving ? admin.saving : admin.save}
        </button>
        <SaveMessage result={result} t={admin} problems={{ "no-car": t.drivingNeedsCar }} />
      </div>
    </form>
  );
}

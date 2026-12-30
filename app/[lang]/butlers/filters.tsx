"use client";

import { usePathname, useRouter } from "next/navigation";
import { useOptimistic, useTransition } from "react";
import type { ButlerFilters } from "@/lib/rules/search";

type Option = { value: string; label: string };
type Values = Record<"date" | "type" | "gender" | "language" | "task", string>;

type Props = {
  filters: ButlerFilters;
  minDate: string;
  maxDate: string;
  options: Record<"type" | "gender" | "language" | "task", Option[]>;
  t: Record<"label" | "date" | "type" | "gender" | "language" | "task" | "any" | "clear", string>;
};

const fieldStyle = "h-12 w-full min-w-0 rounded-xl border border-forest/40 bg-cream px-3";

export function Filters({ filters, minDate, maxDate, options, t }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  // The address holds the real filters. This shows a new choice straight away.
  const [values, setValues] = useOptimistic<Values>({
    date: filters.date ?? "",
    type: filters.type,
    gender: filters.gender ?? "",
    language: filters.language ?? "",
    task: filters.task ?? "",
  });

  function apply(next: Values) {
    const query = new URLSearchParams(
      Object.entries(next).filter(([name, value]) => value && !(name === "type" && value === "day")),
    ).toString();
    startTransition(() => {
      setValues(next);
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    });
  }

  const select = (name: "type" | "gender" | "language" | "task") => (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{t[name]}</span>
      <select
        value={values[name]}
        onChange={(event) => apply({ ...values, [name]: event.target.value })}
        className={fieldStyle}
      >
        {name !== "type" && <option value="">{t.any}</option>}
        {options[name].map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );

  const empty: Values = { date: "", type: "day", gender: "", language: "", task: "" };
  const hasFilters = Object.entries(empty).some(([name, value]) => values[name as keyof Values] !== value);

  return (
    <form
      aria-label={t.label}
      aria-busy={pending}
      onSubmit={(event) => event.preventDefault()}
      className="rounded-3xl bg-sand p-5 sm:p-6"
    >
      <div className="grid grid-cols-2 gap-x-3 gap-y-4 lg:grid-cols-5 lg:gap-4">
        <label className="col-span-2 block lg:col-span-1">
          <span className="mb-1.5 block text-sm font-medium">{t.date}</span>
          <input
            type="date"
            min={minDate}
            max={maxDate}
            value={values.date}
            onChange={(event) => apply({ ...values, date: event.target.value })}
            className={fieldStyle}
          />
        </label>
        {select("type")}
        {select("gender")}
        {select("language")}
        {select("task")}
      </div>
      {hasFilters && (
        <button
          type="button"
          onClick={() => apply(empty)}
          className="mt-4 min-h-11 font-medium underline underline-offset-4"
        >
          {t.clear}
        </button>
      )}
    </form>
  );
}

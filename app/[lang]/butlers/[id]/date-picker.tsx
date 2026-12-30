"use client";

import Link from "next/link";
import { useState } from "react";
import type { BookingType } from "@/lib/data/types";
import type { FreeDate } from "@/lib/rules/search";

const WEEK_WORK_DAYS = 6;

export type PickerDate = FreeDate & { label: string };
export type PickerMonth = {
  key: string;
  label: string;
  /** Empty cells before the 1st, when weeks start on Sunday. */
  offset: number;
  length: number;
};

type Props = {
  dates: PickerDate[];
  months: PickerMonth[];
  weekdays: { short: string; long: string }[];
  /** Address of the booking page for this butler. */
  bookHref: string;
  initialDate?: string;
  initialType: BookingType;
  prices: Record<BookingType, string>;
  pricesAreSamples: boolean;
  t: Record<
    | "title" | "length" | "day" | "week" | "previous" | "next" | "free" | "notFree" | "chooseDate"
    | "chooseWeek" | "from" | "to" | "restDay" | "restDayNote" | "samplePrice" | "book",
    string
  >;
};

export function DatePicker(props: Props) {
  const { dates, months, weekdays, prices, t } = props;
  const [type, setType] = useState(props.initialType);
  const [picked, setPicked] = useState(props.initialDate);
  // Open on the chosen date, or on the first month with a free date.
  const [monthIndex, setMonthIndex] = useState(() => {
    const first = props.initialDate ?? dates.find((item) => item[props.initialType])?.date;
    return Math.max(0, months.findIndex((month) => first?.startsWith(month.key)));
  });

  const month = months[monthIndex];
  const byDate = new Map(dates.map((item, index) => [item.date, { ...item, index }]));

  // A date can be free for a day but not for a week, so check it again here.
  const found = picked ? byDate.get(picked) : undefined;
  const start = found?.[type] ? found : undefined;
  const lastWorkIndex = start && start.index + (type === "week" ? WEEK_WORK_DAYS - 1 : 0);
  const restDay = start && type === "week" ? dates[start.index + WEEK_WORK_DAYS] : undefined;

  return (
    <div>
      <h2 className="font-display text-2xl font-bold">{t.title}</h2>

      <fieldset className="mt-5">
        <legend className="sr-only">{t.length}</legend>
        <div className="grid grid-cols-2 gap-2">
          {(["day", "week"] as const).map((value) => (
            <label
              key={value}
              className="cursor-pointer rounded-xl border border-forest/40 bg-cream px-4 py-3 has-checked:border-forest has-checked:bg-forest has-checked:text-cream has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-bronze"
            >
              <input
                type="radio"
                name="length"
                value={value}
                checked={type === value}
                onChange={() => setType(value)}
                className="sr-only"
              />
              <span className="block font-medium">{t[value]}</span>
              <span className="block tabular-nums">{prices[value]}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {props.pricesAreSamples && <p className="mt-2 text-sm text-bronze">{t.samplePrice}</p>}

      <div className="mt-6 flex items-center justify-between">
        <MonthButton label={t.previous} disabled={monthIndex === 0} onClick={() => setMonthIndex(monthIndex - 1)} back />
        <h3 aria-live="polite" className="text-lg font-semibold">
          {month.label}
        </h3>
        <MonthButton label={t.next} disabled={monthIndex === months.length - 1} onClick={() => setMonthIndex(monthIndex + 1)} />
      </div>

      <div className="mt-3 grid grid-cols-7 gap-y-1 text-center">
        {weekdays.map((weekday) => (
          <span key={weekday.long} className="py-2 text-xs font-medium text-forest-soft">
            <span aria-hidden="true">{weekday.short}</span>
            <span className="sr-only">{weekday.long}</span>
          </span>
        ))}
        {Array.from({ length: month.length }, (_, index) => {
          const date = `${month.key}-${String(index + 1).padStart(2, "0")}`;
          const item = byDate.get(date);
          const isStart = start !== undefined && date === start.date;
          const isWork =
            start !== undefined &&
            lastWorkIndex !== undefined &&
            item !== undefined &&
            item.index >= start.index &&
            item.index <= lastWorkIndex;
          const isRest = restDay !== undefined && date === restDay.date;
          const free = item?.[type] ?? false;
          const color = isWork
            ? "bg-forest font-semibold text-cream"
            : isRest
              ? "border-2 border-dashed border-bronze"
              : free
                ? "bg-cream font-medium hover:bg-gold"
                : "text-forest-soft/70 line-through";

          return (
            <button
              key={date}
              type="button"
              disabled={!free}
              aria-pressed={isStart}
              aria-label={`${item?.label ?? date}, ${isRest ? t.restDay : free ? t.free : t.notFree}`}
              onClick={() => setPicked(date)}
              style={index === 0 ? { gridColumnStart: month.offset + 1 } : undefined}
              className={`mx-auto flex size-10 items-center justify-center rounded-full tabular-nums ${color}`}
            >
              {index + 1}
            </button>
          );
        })}
      </div>

      <div aria-live="polite" className="mt-6 border-t border-forest/20 pt-5 leading-7">
        {!start ? (
          <p>{type === "day" ? t.chooseDate : t.chooseWeek}</p>
        ) : (
          <>
            {type === "day" ? (
              <p className="font-semibold">{start.label}</p>
            ) : (
              <>
                <p className="font-semibold">
                  {t.from} {start.label} {t.to} {dates[lastWorkIndex!].label}
                </p>
                <p className="text-sm text-forest-soft">
                  {t.restDayNote} {restDay?.label}
                </p>
              </>
            )}
            <p className="mt-1 font-display text-3xl font-bold tabular-nums">{prices[type]}</p>
          </>
        )}
      </div>
      {start && (
        <Link
          href={`${props.bookHref}&type=${type}&date=${start.date}`}
          className="mt-4 flex min-h-12 items-center justify-center rounded-full bg-forest px-7 font-medium text-cream hover:bg-forest-soft"
        >
          {t.book}
        </Link>
      )}
    </div>
  );
}

type MonthButtonProps = { label: string; disabled: boolean; onClick: () => void; back?: boolean };

function MonthButton({ label, disabled, onClick, back }: MonthButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex size-11 items-center justify-center rounded-full border border-forest/30 hover:bg-cream disabled:opacity-30"
    >
      <svg
        viewBox="0 0 16 16"
        aria-hidden="true"
        className={`size-4 fill-none stroke-current stroke-2 ${back ? "rotate-180 rtl:rotate-0" : "rtl:rotate-180"}`}
      >
        <path d="M6 3l5 5-5 5" />
      </svg>
    </button>
  );
}

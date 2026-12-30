"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { type FormEvent, type ReactNode, useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/content/en";
import { saveDraft, useDraft } from "@/lib/data/draft";
import { letGoOfDates } from "@/lib/data/customer";
import type { Address, BookingDraft, BookingType, Settings, TaskId } from "@/lib/data/types";
import { fill } from "@/lib/format";
import type { Locale } from "@/lib/i18n";
import type { Calendar } from "@/lib/rules/booking";
import {
  DRAFT_STEPS,
  type DraftField,
  firstOpenStep,
  fitDraft,
  governorates,
  missingFields,
  NOTES_MAX,
  openStep,
} from "@/lib/rules/draft";
import { Summary } from "./summary";

type Text = Dictionary["book"]["form"];

export type BookingFormProps = {
  bookingKey: string;
  dates: { butlerId: string; type: BookingType; start: string };
  datesLabel: string;
  office: { calendar: Calendar; settings: Settings };
  price: string;
  locale: Locale;
  butlerName: string;
  changeHref: string;
  /** Shown when someone else has these dates. */
  taken: ReactNode;
  days: { date: string; kind: "work" | "rest"; label: string }[];
  times: { value: string; label: string; free: boolean }[];
  tasks: { id: TaskId; name: string }[];
  t: Text;
};

type StepProps = BookingFormProps & {
  draft: BookingDraft;
  change: (part: Partial<BookingDraft>) => void;
  missing: DraftField[];
};

const inputStyle =
  "w-full rounded-xl border border-forest/40 bg-white/60 px-4 aria-invalid:border-2 aria-invalid:border-red-800";
const choiceStyle =
  "flex min-h-13 cursor-pointer items-center gap-3 rounded-xl border border-forest/40 bg-white/60 px-4 py-3 has-checked:border-forest has-checked:bg-sand has-checked:font-medium has-disabled:cursor-default has-disabled:opacity-50";

export function BookingForm(props: BookingFormProps) {
  const { t } = props;
  const saved = useDraft();
  const stepInAddress = useSearchParams().get("step");
  const [showMissing, setShowMissing] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const draft =
    saved &&
    fitDraft(saved, {
      bookingKey: props.bookingKey,
      times: props.times.filter((time) => time.free).map((time) => time.value),
      taskIds: props.tasks.map((task) => task.id),
    });
  // "Book again" fills in most answers, so start at the first one that is missing.
  const wantedStep = stepInAddress === null ? undefined : Number(stepInAddress) - 1;
  const step = draft && (wantedStep === undefined ? firstOpenStep(draft) : openStep(draft, wantedStep));

  // After moving to another step, start reading from its title.
  const lastStep = useRef(step);
  useEffect(() => {
    if (lastStep.current !== undefined && step !== undefined && lastStep.current !== step) {
      formRef.current?.querySelector("h2")?.focus();
    }
    lastStep.current = step;
  }, [step]);

  // If the address asks for a step that is not open yet, correct it. Otherwise
  // the form would jump ahead as soon as the current step had one answer.
  useEffect(() => {
    if (step !== undefined && step !== wantedStep) {
      const url = new URL(window.location.href);
      url.searchParams.set("step", String(step + 1));
      window.history.replaceState(null, "", url);
    }
  }, [step, wantedStep]);

  if (!draft || step === undefined) return null;

  // Each step has its own address, so the browser's back button works too.
  function goTo(next: number) {
    setShowMissing(false);
    const url = new URL(window.location.href);
    // A quick second press must not add the same step to the history again.
    if (url.searchParams.get("step") === String(next + 1)) return;
    url.searchParams.set("step", String(next + 1));
    window.history.pushState(null, "", url);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (missingFields(draft!, DRAFT_STEPS[step!]).length === 0) return goTo(step! + 1);
    setShowMissing(true);
    // Wait until the fields are marked, then go to the first one.
    requestAnimationFrame(() =>
      formRef.current?.querySelector<HTMLElement>("[aria-invalid=true], [data-missing=true] input")?.focus(),
    );
  }

  const stepProps: StepProps = {
    ...props,
    draft,
    change: (part) => saveDraft({ ...draft, ...part }),
    missing: showMissing && step < DRAFT_STEPS.length ? missingFields(draft, DRAFT_STEPS[step]) : [],
  };
  const total = DRAFT_STEPS.length;
  const finished = step === total;

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="mt-8">
      {!finished && (
        <>
          <p className="text-sm font-medium text-forest-soft">{fill(t.progress, { step: step + 1, total })}</p>
          <div aria-hidden="true" className="mb-6 mt-2 grid grid-cols-4 gap-1.5">
            {DRAFT_STEPS.map((name, index) => (
              <span key={name} className={`h-1.5 rounded-full ${index <= step ? "bg-forest" : "bg-forest/20"}`} />
            ))}
          </div>
        </>
      )}

      {step === 0 && <WhenStep {...stepProps} />}
      {step === 1 && <TasksStep {...stepProps} />}
      {step === 2 && <AddressStep {...stepProps} />}
      {step === 3 && <RulesStep {...stepProps} />}
      {finished && (
        <>
          <StepTitle>{t.done.title}</StepTitle>
          <Summary {...props} draft={draft} goTo={goTo} />
        </>
      )}

      <div className="mt-8 flex gap-3">
        {step > 0 && (
          <button
            type="button"
            onClick={() => goTo(step - 1)}
            className="min-h-12 rounded-full border border-forest/40 px-7 font-medium hover:bg-sand"
          >
            {t.back}
          </button>
        )}
        {!finished && (
          <button className="min-h-12 flex-1 rounded-full bg-forest px-7 font-medium text-cream hover:bg-forest-soft sm:flex-none">
            {t.next}
          </button>
        )}
      </div>
    </form>
  );
}

function StepTitle({ children }: { children: ReactNode }) {
  return (
    <h2 tabIndex={-1} className="font-display text-2xl font-bold outline-none sm:text-3xl">
      {children}
    </h2>
  );
}

function ErrorText({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <p id={id} role="alert" className="mt-2 font-medium text-red-800">
      {children}
    </p>
  );
}

function WhenStep({ draft, change, missing, days, times, changeHref, t }: StepProps) {
  const isMissing = missing.includes("time");
  return (
    <>
      <StepTitle>{t.when.title}</StepTitle>
      <fieldset className="mt-5" data-missing={isMissing}>
        <legend className="font-medium">{t.when.time}</legend>
        <div className="mt-2 grid gap-2">
          {times.map((time) => (
            <label key={time.value} className={choiceStyle}>
              <input
                type="radio"
                name="time"
                className="size-5 shrink-0 accent-forest"
                checked={draft.time === time.value}
                disabled={!time.free}
                onChange={() => change({ time: time.value })}
              />
              <span>
                {time.label}
                {!time.free && ` (${t.when.closed})`}
              </span>
            </label>
          ))}
        </div>
        {isMissing && <ErrorText>{t.when.missing}</ErrorText>}
      </fieldset>

      {days.length > 1 && (
        <>
          <h3 className="mt-8 font-medium">{t.when.days}</h3>
          <ol className="mt-2 divide-y divide-forest/15 border-y border-forest/15">
            {days.map((day) => (
              <li key={day.date} className={`flex justify-between gap-4 py-2.5 ${day.kind === "rest" ? "text-forest-soft" : ""}`}>
                <span>{day.label}</span>
                {day.kind === "rest" && <span className="font-medium text-bronze">{t.when.restDay}</span>}
              </li>
            ))}
          </ol>
        </>
      )}
      <Link href={changeHref} onClick={() => void letGoOfDates()} className="mt-4 inline-flex min-h-11 items-center font-medium underline underline-offset-4">
        {t.when.changeDates}
      </Link>
    </>
  );
}

function TasksStep({ draft, change, missing, tasks, butlerName, t }: StepProps) {
  const isMissing = missing.includes("tasks");
  return (
    <>
      <StepTitle>{t.tasks.title}</StepTitle>
      <fieldset className="mt-3" data-missing={isMissing}>
        <legend className="text-forest-soft">{t.tasks.text}</legend>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {tasks.map((task) => (
            <label key={task.id} className={choiceStyle}>
              <input
                type="checkbox"
                className="size-5 shrink-0 accent-forest"
                checked={draft.taskIds.includes(task.id)}
                onChange={(event) =>
                  change({
                    taskIds: event.target.checked
                      ? [...draft.taskIds, task.id]
                      : draft.taskIds.filter((id) => id !== task.id),
                  })
                }
              />
              {task.name}
            </label>
          ))}
        </div>
      </fieldset>
      {!tasks.some((task) => task.id === "driving") && (
        <p className="mt-3 text-sm text-forest-soft">{fill(t.tasks.noDriving, { name: butlerName })}</p>
      )}

      <label htmlFor="notes" className="mt-6 block font-medium">
        {t.tasks.notes}
      </label>
      <p id="notes-hint" className="mt-1 text-sm leading-6 text-forest-soft">
        {t.tasks.notesHint}
      </p>
      <textarea
        id="notes"
        rows={4}
        maxLength={NOTES_MAX}
        value={draft.notes}
        onChange={(event) => change({ notes: event.target.value })}
        aria-describedby="notes-hint"
        className={`${inputStyle} mt-2 py-3`}
      />
      {isMissing && <ErrorText>{t.tasks.missing}</ErrorText>}
    </>
  );
}

function AddressStep({ draft, change, missing, t }: StepProps) {
  const { address } = draft;
  const set = (part: Partial<Address>) => change({ address: { ...address, ...part } });

  const field = (name: "area" | "block" | "street" | "building", wide = false) => {
    const isMissing = missing.includes(name);
    return (
      <div className={wide ? "col-span-2" : ""}>
        <label htmlFor={name} className="block font-medium">
          {t.address[name]}
        </label>
        <input
          id={name}
          autoComplete="off"
          maxLength={80}
          value={address[name]}
          onChange={(event) => set({ [name]: event.target.value })}
          aria-invalid={isMissing}
          aria-describedby={isMissing ? `${name}-error` : undefined}
          className={`${inputStyle} mt-1.5 h-13`}
        />
        {isMissing && <ErrorText id={`${name}-error`}>{t.required}</ErrorText>}
      </div>
    );
  };
  const governorateMissing = missing.includes("governorate");

  return (
    <>
      <StepTitle>{t.address.title}</StepTitle>
      <p className="mt-4 rounded-xl border border-bronze/50 bg-gold/20 px-4 py-3 text-sm leading-6">{t.address.demo}</p>
      <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-5">
        <div className="col-span-2">
          <label htmlFor="governorate" className="block font-medium">
            {t.address.governorate}
          </label>
          <select
            id="governorate"
            value={address.governorate}
            onChange={(event) => set({ governorate: event.target.value as Address["governorate"] })}
            aria-invalid={governorateMissing}
            aria-describedby={governorateMissing ? "governorate-error" : undefined}
            className={`${inputStyle} mt-1.5 h-13`}
          >
            <option value="">{t.address.choose}</option>
            {governorates.map((id) => (
              <option key={id} value={id}>
                {t.address.governorates[id]}
              </option>
            ))}
          </select>
          {governorateMissing && <ErrorText id="governorate-error">{t.required}</ErrorText>}
        </div>
        {field("area", true)}
        {field("block")}
        {field("street")}
        {field("building", true)}
        <div className="col-span-2">
          <label htmlFor="directions" className="block font-medium">
            {t.address.directions}
          </label>
          <textarea
            id="directions"
            rows={2}
            maxLength={NOTES_MAX}
            value={address.directions}
            onChange={(event) => set({ directions: event.target.value })}
            className={`${inputStyle} mt-1.5 py-3`}
          />
        </div>
      </div>
    </>
  );
}

function RulesStep({ draft, change, missing, office, t }: StepProps) {
  const rules = [
    { field: "adultAtHome", label: t.rules.adult },
    { field: "noBannedTasks", label: t.rules.noBanned },
  ] as const;

  return (
    <>
      <StepTitle>{t.rules.title}</StepTitle>
      <h3 className="mt-6 text-lg font-semibold">{t.rules.bannedTitle}</h3>
      <ul className="mt-2 list-disc space-y-1.5 ps-5 leading-7">
        {t.rules.banned.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p className="mt-3 leading-7 text-forest-soft">{t.rules.refuse}</p>
      <h3 className="mt-6 text-lg font-semibold">{t.rules.cancelTitle}</h3>
      <p className="mt-1 leading-7">{fill(t.rules.cancel, { hours: office.settings.freeCancelHours })}</p>

      <div className="mt-6 grid gap-2">
        {rules.map(({ field, label }) => (
          <label key={field} className={choiceStyle}>
            <input
              type="checkbox"
              className="size-5 shrink-0 accent-forest"
              checked={draft[field]}
              aria-invalid={missing.includes(field)}
              onChange={(event) => change({ [field]: event.target.checked })}
            />
            {label}
          </label>
        ))}
      </div>
      {missing.length > 0 && <ErrorText>{t.rules.missing}</ErrorText>}
    </>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { confirmBooking, holdDates, useCustomer, useNow } from "@/lib/data/customer";
import { saveDraft } from "@/lib/data/draft";
import type { BookingDraft } from "@/lib/data/types";
import { fill } from "@/lib/format";
import { emptyDraft } from "@/lib/rules/draft";
import type { BookingFormProps } from "./booking-form";

type Props = BookingFormProps & { draft: BookingDraft; goTo: (step: number) => void };

const DATES_GONE = ["taken", "butler-away", "too-many-days", "too-soon"];

export function Summary(props: Props) {
  const { dates, office, draft, goTo, locale, days, times, tasks } = props;
  const t = props.t.done;
  const router = useRouter();
  const customer = useCustomer();
  const now = useNow();
  const [confirming, setConfirming] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  // After a hold has ended, the customer must ask for the dates again.
  const [hadHold, setHadHold] = useState(false);

  const mine = customer?.hold;
  const hold =
    mine && mine.butlerId === dates.butlerId && mine.type === dates.type && mine.start === dates.start ? mine : undefined;

  async function askForHold() {
    setProblem(null);
    const answer = await holdDates(dates, draft.time);
    if (answer.ok) setHadHold(true);
    else setProblem(answer.reason ?? "failed");
  }

  const needsHold = customer !== undefined && !hold && !hadHold;
  useEffect(() => {
    // The state is set after the database answers, not during this effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (needsHold) void askForHold();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when a hold is missing
  }, [needsHold]);

  if (problem) {
    if (DATES_GONE.includes(problem)) return <div role="alert">{props.taken}</div>;
    return (
      <div role="alert" className="mt-5 rounded-3xl bg-sand p-6">
        <p className="leading-7">{problem === "too-many-bookings" ? t.tooMany : t.failed}</p>
        <button type="button" onClick={askForHold} className="mt-4 min-h-11 font-medium underline underline-offset-4">
          {t.tryAgain}
        </button>
      </div>
    );
  }

  const endsAt = hold ? new Date(hold.endsAt).getTime() : 0;
  if (now === undefined || (!hold && !hadHold)) return <p className="mt-4">{t.holding}</p>;

  if (!hold || endsAt <= now) {
    return (
      <div role="alert" className="mt-5 rounded-3xl bg-sand p-6">
        <h3 className="text-lg font-semibold">{fill(t.ended, { minutes: office.settings.holdMinutes })}</h3>
        <p className="mt-2 leading-7">{t.endedText}</p>
        <button
          type="button"
          onClick={askForHold}
          className="mt-5 min-h-12 rounded-full bg-forest px-7 font-medium text-cream hover:bg-forest-soft"
        >
          {t.holdAgain}
        </button>
      </div>
    );
  }

  async function confirm(holdId: string) {
    setConfirming(true);
    const answer = await confirmBooking(holdId, draft);
    if (!answer.ok) {
      setConfirming(false);
      if (answer.reason !== "hold-ended") setProblem("failed");
      return;
    }
    router.replace(`/${locale}/book/confirmed?booking=${answer.number}`);
    // Keep only the address for the next booking.
    saveDraft({ ...emptyDraft, address: draft.address });
  }

  const secondsLeft = Math.floor((endsAt - now) / 1000);
  const timeLeft = `${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, "0")}`;
  const restDay = days.find((day) => day.kind === "rest");
  const { address } = draft;
  const rows = [
    { name: t.dates, lines: [props.datesLabel, restDay && fill(t.restDay, { date: restDay.label })], step: null },
    { name: t.hours, lines: [times.find((time) => time.value === draft.time)?.label], step: 0 },
    {
      name: t.tasks,
      lines: [
        tasks
          .filter((task) => draft.taskIds.includes(task.id))
          .map((task) => task.name)
          .join(locale === "ar" ? "، " : ", "),
        draft.notes.trim() && `${t.notes}: ${draft.notes.trim()}`,
      ],
      step: 1,
    },
    {
      name: t.address,
      lines: [
        address.governorate && props.t.address.governorates[address.governorate],
        fill(t.addressLine, { area: address.area, block: address.block, street: address.street, building: address.building }),
        address.directions.trim(),
      ],
      step: 2,
    },
  ];

  return (
    <>
      <p className="mt-2 text-forest-soft">{t.text}</p>
      <p className="mt-5 flex flex-wrap items-baseline justify-between gap-x-4 rounded-2xl bg-forest px-5 py-4 text-cream">
        {t.timer}
        <span role="timer" dir="ltr" className="font-display text-2xl font-bold tabular-nums text-gold">
          {timeLeft}
        </span>
      </p>

      <dl className="mt-5 divide-y divide-forest/15">
        {rows.map(({ name, lines, step }) => (
          <div key={name} className="grid grid-cols-[1fr_auto] gap-x-4 py-4">
            <dt className="text-sm text-forest-soft">{name}</dt>
            <dd className="col-start-1 min-w-0 leading-7 wrap-anywhere">
              {lines.filter(Boolean).map((line) => (
                <span key={line} className="block whitespace-pre-line">
                  {line}
                </span>
              ))}
            </dd>
            {step !== null && (
              <dd className="col-start-2 row-span-2 row-start-1">
                <button
                  type="button"
                  aria-label={`${t.edit}: ${name}`}
                  onClick={() => goTo(step)}
                  className="min-h-11 font-medium underline underline-offset-4"
                >
                  {t.edit}
                </button>
              </dd>
            )}
          </div>
        ))}
      </dl>

      <div className="rounded-3xl bg-sand p-6">
        <p className="flex flex-wrap items-baseline justify-between gap-x-4">
          <span className="text-lg font-semibold">{t.total}</span>
          <span className="font-display text-3xl font-bold tabular-nums">{props.price}</span>
        </p>
        {office.settings.pricesAreSamples && <p className="text-sm text-bronze">{t.sample}</p>}
        <p className="mt-2 text-sm leading-6 text-forest-soft">{t.notIncluded}</p>
        <h3 className="mt-5 font-semibold">{t.payment}</h3>
        <p className="mt-1 leading-7">{t.paymentText}</p>
        <button
          type="button"
          onClick={() => confirm(hold.id)}
          disabled={confirming}
          className="mt-5 min-h-13 w-full rounded-full bg-forest px-7 text-lg font-medium text-cream hover:bg-forest-soft disabled:opacity-60"
        >
          {confirming ? t.confirming : t.confirm}
        </button>
      </div>
    </>
  );
}

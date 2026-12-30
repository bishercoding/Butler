"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAccount } from "@/lib/data/account";
import { confirmBooking, holdDates, useBookings, useDemoNow, useHolder } from "@/lib/data/bookings";
import { saveDraft } from "@/lib/data/draft";
import type { BookingDraft } from "@/lib/data/types";
import { fill } from "@/lib/format";
import { emptyDraft } from "@/lib/rules/draft";
import { findHold } from "@/lib/rules/hold";
import type { BookingFormProps } from "./booking-form";

type Props = BookingFormProps & { draft: BookingDraft; goTo: (step: number) => void };

export function Summary(props: Props) {
  const { dates, office, draft, goTo, locale, days, times, tasks } = props;
  const t = props.t.done;
  const router = useRouter();
  const customer = useAccount()?.customer;
  const state = useBookings();
  const holder = useHolder();
  const now = useDemoNow();
  const [confirming, setConfirming] = useState(false);

  const hold = state && holder ? findHold(state, holder, dates) : undefined;
  const request = { ...dates, time: draft.time };
  const askForHold = () => holdDates(request, office);

  // Hold the dates when the summary opens. After a hold ends, the customer
  // must ask again. If someone else has the dates, TakenCheck says so.
  const needsHold = state !== undefined && !hold;
  useEffect(() => {
    if (needsHold) askForHold();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when a hold is missing
  }, [needsHold]);

  if (!hold || now === undefined) return <p className="mt-4">{t.holding}</p>;

  if (hold.endsAt <= now) {
    return (
      <div role="alert" className="mt-5 rounded-3xl bg-sand p-6">
        <h3 className="text-lg font-semibold">{t.ended}</h3>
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

  async function confirm() {
    if (!customer) return;
    setConfirming(true);
    const { time, taskIds, notes, address } = draft;
    const number = await confirmBooking(
      { ...dates, customerName: customer.name, customerPhone: customer.phone, time, taskIds, notes: notes.trim(), address },
      office,
    );
    if (!number) return setConfirming(false);
    router.replace(`/${locale}/book/confirmed?booking=${number}`);
    // Keep only the address for the next booking.
    saveDraft({ ...emptyDraft, address });
  }

  const secondsLeft = Math.floor((hold.endsAt - now) / 1000);
  const timeLeft = `${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, "0")}`;
  const restDay = days.find((day) => day.kind === "rest");
  const { address } = draft;
  const rows = [
    {
      name: t.dates,
      lines: [props.datesLabel, restDay && fill(t.restDay, { date: restDay.label })],
      step: null,
    },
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
          onClick={confirm}
          disabled={confirming}
          className="mt-5 min-h-13 w-full rounded-full bg-forest px-7 text-lg font-medium text-cream hover:bg-forest-soft disabled:opacity-60"
        >
          {confirming ? t.confirming : t.confirm}
        </button>
      </div>
    </>
  );
}

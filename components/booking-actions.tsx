"use client";

import { type FormEvent, useEffect, useState } from "react";
import type { BookingInfo } from "@/lib/booking-info";
import { addReview, cancelBooking, chooseAfterAbsence, type AbsenceChoice, finishBooking, getReplacements } from "@/lib/data/customer";
import type { Booking } from "@/lib/data/types";
import { fill, formatDate } from "@/lib/format";
import { addDays, kuwaitDate } from "@/lib/rules/dates";
import { cancelTerms, canReview } from "@/lib/rules/my-bookings";
import { formatKwd } from "@/lib/rules/money";

type Props = { booking: Booking; info: BookingInfo; now: number };

const mainButton =
  "inline-flex min-h-12 items-center justify-center rounded-full bg-forest px-7 font-medium text-cream hover:bg-forest-soft disabled:opacity-60";
const quietButton = "min-h-11 font-medium underline underline-offset-4 disabled:opacity-60";
const fieldStyle = "mt-1.5 w-full rounded-xl border border-forest/40 bg-cream px-4";

/** Runs one action at a time and keeps the last problem. */
function useAction() {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  async function run(action: () => Promise<{ ok: boolean; reason?: string }>) {
    setBusy(true);
    setProblem(null);
    const answer = await action();
    setBusy(false);
    if (!answer.ok) setProblem(answer.reason ?? "failed");
    return answer.ok;
  }
  return { busy, problem, run };
}

function Problem({ children }: { children: string | null }) {
  return (
    <p role="alert" className="mt-3 font-medium text-red-800 empty:hidden">
      {children}
    </p>
  );
}

export function CancelBooking({ booking, info, now }: Props) {
  const t = info.t.cancel;
  const { busy, problem, run } = useAction();
  const [asking, setAsking] = useState(false);
  const terms = cancelTerms(booking, now);
  if (!terms) return null;

  const cost =
    terms === "free"
      ? t.free
      : fill(t.late, { hours: booking.freeCancelHours, price: formatKwd(booking.priceFils, info.locale) });

  return (
    <section className="mt-8 border-t border-forest/15 pt-6">
      <h2 className="font-semibold">{t.title}</h2>
      <p className="mt-1 leading-7 text-forest-soft">{cost}</p>
      {asking ? (
        <div role="group" aria-label={t.sure} className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-3">
          <p className="w-full font-medium">{t.sure}</p>
          <button type="button" disabled={busy} onClick={() => run(() => cancelBooking(booking.id))} className={mainButton}>
            {t.yes}
          </button>
          <button type="button" disabled={busy} onClick={() => setAsking(false)} className={quietButton}>
            {t.no}
          </button>
        </div>
      ) : (
        <button type="button" onClick={() => setAsking(true)} className={`${quietButton} mt-1`}>
          {t.action}
        </button>
      )}
      <Problem>{problem && t.failed}</Problem>
    </section>
  );
}

export function AbsenceChoices({ booking, info, now }: Props) {
  const t = info.t.absence;
  const { busy, problem, run } = useAction();
  const [others, setOthers] = useState<string[]>();
  const [start, setStart] = useState("");

  useEffect(() => {
    let active = true;
    void getReplacements(booking.id).then((ids) => active && setOthers(ids));
    return () => {
      active = false;
    };
  }, [booking.id]);

  if (booking.status !== "needs-choice" || !booking.absentFrom) return null;
  const choose = (answer: AbsenceChoice) => run(() => chooseAfterAbsence(booking.id, answer));
  const name = info.butlers[booking.butlerId]?.name ?? "";
  const wholeBooking = booking.absentFrom === booking.start;
  const today = kuwaitDate(new Date(now));
  const earliest = [addDays(today, 1), addDays(booking.absentFrom, 1)].sort().at(-1);

  return (
    <section className="mt-4 rounded-3xl border-2 border-bronze bg-gold/20 p-6">
      <h2 className="font-display text-2xl font-bold">{fill(t.title, { name })}</h2>
      <p className="mt-2 leading-7">
        {fill(t.text, { date: formatDate(booking.absentFrom, info.locale) })} {!wholeBooking && t.partly}
      </p>

      <h3 className="mt-6 font-semibold">{t.replacement}</h3>
      {others?.length === 0 && <p className="mt-1 text-forest-soft">{t.nobody}</p>}
      <div className="mt-2 flex flex-wrap gap-2">
        {others?.map((id) => (
          <button key={id} type="button" disabled={busy} onClick={() => choose({ choice: "replacement", butlerId: id })} className={mainButton}>
            {info.butlers[id]?.name}
          </button>
        ))}
      </div>

      <form
        className="mt-6"
        onSubmit={(event) => {
          event.preventDefault();
          if (start) void choose({ choice: "new-dates", start });
        }}
      >
        <label className="font-semibold">
          {fill(t.newDates, { name })}
          <input
            type="date"
            required
            min={earliest}
            max={addDays(today, info.settings.maxDaysAhead)}
            value={start}
            onChange={(event) => setStart(event.target.value)}
            className={`${fieldStyle} block h-12 font-normal`}
          />
        </label>
        <button disabled={busy} className={`${mainButton} mt-3`}>
          {t.move}
        </button>
      </form>

      <h3 className="mt-6 font-semibold">{t.cancel}</h3>
      <p className="mt-1 text-sm leading-6 text-forest-soft">{wholeBooking ? t.cancelAll : t.cancelRest}</p>
      <button type="button" disabled={busy} onClick={() => choose({ choice: "cancel" })} className={`${quietButton} mt-1`}>
        {t.cancelAction}
      </button>
      <Problem>{problem && (["taken", "butler-away", "too-many-days", "too-soon", "too-far"].includes(problem) ? t.notFree : t.failed)}</Problem>
    </section>
  );
}

export function ReviewForm({ booking, info, now }: Props) {
  const t = info.t.review;
  const { busy, problem, run } = useAction();
  const [stars, setStars] = useState(0);
  const name = info.butlers[booking.butlerId]?.name ?? "";

  if (booking.stars !== null) return <p className="mt-6 font-medium text-bronze">{fill(t.thanks, { stars: booking.stars })}</p>;
  if (!canReview(booking, now)) return null;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const comment = String(new FormData(event.currentTarget).get("comment"));
    if (stars > 0) void run(() => addReview(booking.id, stars, comment));
  }

  return (
    <form onSubmit={submit} className="mt-4 rounded-3xl bg-sand p-6">
      <h2 className="font-display text-2xl font-bold">{fill(t.title, { name })}</h2>
      <fieldset className="mt-3">
        <legend className="sr-only">{t.stars}</legend>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((value) => (
            <label key={value} className="cursor-pointer rounded-lg has-focus-visible:outline-3 has-focus-visible:outline-bronze">
              <input
                type="radio"
                name="stars"
                value={value}
                checked={stars === value}
                onChange={() => setStars(value)}
                className="sr-only"
              />
              <span aria-hidden="true" className={`flex size-11 items-center justify-center text-3xl ${value <= stars ? "text-bronze" : "text-forest/25"}`}>
                ★
              </span>
              <span className="sr-only">{fill(t.star, { stars: value })}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="mt-3 block font-medium">
        {t.comment}
        <textarea name="comment" rows={3} maxLength={500} className={`${fieldStyle} py-3`} />
      </label>
      <p className="mt-2 text-sm leading-6 text-forest-soft">{t.public} {info.demoMode && t.demo}</p>
      <button disabled={busy || stars === 0} className={`${mainButton} mt-4`}>
        {t.send}
      </button>
      <Problem>{problem && t.failed}</Problem>
    </form>
  );
}

/** Demo only: skips to the end of the booking, to try reviews and extra hours. */
export function SkipToEnd({ booking, info }: Omit<Props, "now">) {
  const { busy, problem, run } = useAction();
  const t = info.t.skip;
  if (!info.demoMode || booking.status !== "confirmed") return null;
  return (
    <div className="mt-6 rounded-xl border border-bronze/50 bg-gold/20 px-4 py-3 text-sm leading-6">
      <p>{t.text}</p>
      <button type="button" disabled={busy} onClick={() => run(() => finishBooking(booking.id))} className={quietButton}>
        {t.action}
      </button>
      <Problem>{problem && t.failed}</Problem>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type { BookingInfo } from "@/lib/booking-info";
import { useAccount } from "@/lib/data/account";
import { letGoOfDates, useBookings, useDemoNow } from "@/lib/data/bookings";
import { saveDraft } from "@/lib/data/draft";
import type { Booking } from "@/lib/data/types";
import { fill, formatDate, formatHours } from "@/lib/format";
import { bookingDays } from "@/lib/rules/booking";
import { formatKwd } from "@/lib/rules/money";
import { bookingPhase, canMessage, draftFromBooking, whatsAppLink } from "@/lib/rules/my-bookings";
import { overtimeOf } from "@/lib/rules/office";

const mainButton =
  "inline-flex min-h-12 items-center justify-center rounded-full bg-forest px-7 font-medium text-cream hover:bg-forest-soft";

/** The dates of a booking, such as "Sunday 10 January to Friday 15 January". */
export function bookingDates({ butlerId, type, start }: Booking, { locale, t }: BookingInfo): string {
  if (type === "day") return formatDate(start, locale);
  const lastDay = bookingDays(butlerId, type, start).findLast((day) => day.kind === "work")!;
  return `${formatDate(start, locale)} ${t.to} ${formatDate(lastDay.date, locale)}`;
}

type FactsProps = { booking: Booking; overtime: OvertimeEntries; info: BookingInfo };
type OvertimeEntries = ReturnType<typeof overtimeOf>;

/** Everything about a booking, for the customer and the office. */
export function BookingFacts({ booking, overtime, info }: FactsProps) {
  const { locale, t } = info;
  const { area, block, street, building, governorate, directions } = booking.address;
  const separator = locale === "ar" ? "، " : ", ";
  const rows = [
    { name: t.butler, lines: [info.butlers[booking.butlerId].name] },
    { name: t.labels.dates, lines: [bookingDates(booking, info)] },
    { name: t.labels.hours, lines: [formatHours(booking.time, t.hours, locale)] },
    {
      name: t.labels.tasks,
      lines: [
        booking.taskIds.map((id) => info.tasks[id]).join(separator),
        booking.notes && `${t.labels.notes}: ${booking.notes}`,
      ],
    },
    {
      name: t.labels.address,
      lines: [
        governorate && t.governorates[governorate],
        fill(t.labels.addressLine, { area, block, street, building }),
        directions,
      ],
    },
    ...(overtime.hours > 0
      ? [
          { name: t.bookingPrice, lines: [formatKwd(booking.priceFils, locale)] },
          {
            name: fill(t.extraHours, { hours: overtime.hours }),
            lines: [formatKwd(overtime.priceFils, locale)],
          },
        ]
      : []),
    { name: t.labels.total, lines: [formatKwd(booking.priceFils + overtime.priceFils, locale)] },
    { name: t.labels.payment, lines: [t.notCollected] },
  ];

  return (
    <dl className="divide-y divide-forest/15">
      {rows.map(({ name, lines }) => (
        <div key={name} className="py-4">
          <dt className="text-sm text-forest-soft">{name}</dt>
          <dd className="mt-0.5 leading-7 wrap-anywhere">
            {lines.filter(Boolean).map((line) => (
              <span key={line} className="block whitespace-pre-line">
                {line}
              </span>
            ))}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** One booking, found by the number in the address. */
export function BookingView({ info, justBooked = false }: { info: BookingInfo; justBooked?: boolean }) {
  const { locale, t } = info;
  const number = useSearchParams().get("booking");
  const account = useAccount();
  const state = useBookings();
  const now = useDemoNow();
  const router = useRouter();
  if (!state || !account || now === undefined) return <p>{t.loading}</p>;

  // Only show a booking to the customer who made it.
  const booking = state.bookings.find(
    (item) => item.number === number && account.signedIn && item.customerPhone === account.customer?.phone,
  );
  if (!booking) {
    return (
      <>
        <h1 className="text-lg leading-8">{t.missing}</h1>
        <Link href={`/${locale}/bookings`} className={`${mainButton} mt-6`}>
          {t.title}
        </Link>
      </>
    );
  }

  const butler = info.butlers[booking.butlerId];
  function bookAgain(old: Booking) {
    letGoOfDates();
    saveDraft(draftFromBooking(old));
    router.push(`/${locale}/butlers/${old.butlerId}?type=${old.type}`);
  }

  return (
    <>
      {!justBooked && (
        <Link href={`/${locale}/bookings`} className="inline-flex min-h-11 items-center underline underline-offset-4">
          {t.back}
        </Link>
      )}
      <h1 className="mt-2 font-display text-4xl font-bold leading-tight sm:text-5xl">
        {justBooked ? t.confirmed : fill(t.withButler, { name: butler.name })}
      </h1>
      <div className="mt-6 flex flex-wrap items-end justify-between gap-3 rounded-3xl bg-forest p-6 text-cream">
        <p>
          <span className="block text-sm">{t.number}</span>
          <span dir="ltr" className="font-display text-3xl font-bold tabular-nums text-gold">
            {booking.number}
          </span>
        </p>
        <p className="font-medium">{t.phase[bookingPhase(booking, now)]}</p>
      </div>

      {canMessage(booking, now) && (
        <section className="mt-4 rounded-3xl bg-sand p-6">
          <h2 className="font-display text-2xl font-bold">{fill(t.talk, { name: butler.name })}</h2>
          <a
            href={whatsAppLink(butler.phone, fill(t.message, { name: butler.name, number: booking.number }))}
            target="_blank"
            rel="noopener noreferrer"
            className={`${mainButton} mt-4 w-full sm:w-auto`}
          >
            {t.whatsApp}
          </a>
          {!butler.phone && <p className="mt-3 text-sm leading-6 text-forest-soft">{t.whatsAppDemo}</p>}
          <h3 className="mt-5 font-semibold">{t.emergency}</h3>
          {info.officePhone ? (
            <a href={`tel:+965${info.officePhone}`} dir="ltr" className="inline-flex min-h-11 items-center font-medium underline underline-offset-4">
              +965 {info.officePhone.slice(0, 4)} {info.officePhone.slice(4)}
            </a>
          ) : (
            <p className="mt-1 text-sm leading-6 text-forest-soft">{t.noOffice}</p>
          )}
        </section>
      )}

      <div className="mt-4">
        <BookingFacts booking={booking} overtime={overtimeOf(state, booking.number)} info={info} />
      </div>
      <p className="mt-4 rounded-xl border border-bronze/50 bg-gold/20 px-4 py-3 text-sm leading-6">{t.demo}</p>

      {justBooked ? (
        <Link href={`/${locale}/bookings`} className={`${mainButton} mt-6`}>
          {t.title}
        </Link>
      ) : (
        <section className="mt-8">
          <button type="button" onClick={() => bookAgain(booking)} className={mainButton}>
            {t.again}
          </button>
          <p className="mt-2 text-sm leading-6 text-forest-soft">{fill(t.againText, { name: butler.name })}</p>
        </section>
      )}
    </>
  );
}

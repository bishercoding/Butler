import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Portrait } from "@/components/portrait";
import type { Dictionary } from "@/content/en";
import { getButler, getButlers, getSettings, getTasks } from "@/lib/data";
import { getToday } from "@/lib/data/today";
import { fill, formatDate, formatHours, getDictionary, hasLocale, type Locale } from "@/lib/i18n";
import { bookingDays, checkAvailability } from "@/lib/rules/booking";
import { bookingPriceFils, formatKwd } from "@/lib/rules/money";
import { isFree, parseFilters } from "@/lib/rules/search";
import { BookingForm } from "./booking-form";
import { BookingGate } from "./booking-gate";
import { TakenCheck } from "./taken-check";

type Props = PageProps<"/[lang]/book">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDictionary(lang);
  return { title: `${t.book.title} | ${t.name}` };
}

export default async function BookPage({ params, searchParams }: Props) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang).book;

  return (
    <div className="mx-auto w-full max-w-xl px-5 pb-28 pt-8 sm:px-8 lg:pt-12">
      <h1 className="font-display text-4xl font-bold leading-tight sm:text-5xl">{t.title}</h1>
      <div className="mt-8">
        <Suspense fallback={<p>{t.loading}</p>}>
          <Booking lang={lang} searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

async function Booking({ lang, searchParams }: { lang: Locale } & Pick<Props, "searchParams">) {
  const t = getDictionary(lang).book;
  const params = await searchParams;
  const { date, type } = parseFilters(params);
  const butler = typeof params.butler === "string" ? await getButler(params.butler) : null;
  if (!butler || !date) return <NotFree href={`/${lang}/butlers`} t={t} />;

  const [{ now, officeCalendar, calendar }, settings, allTasks, butlers] = await Promise.all([
    getToday(),
    getSettings(),
    getTasks(),
    getButlers(),
  ]);
  const name = butler.name[lang];
  const query = new URLSearchParams({ butler: butler.id, date, type }).toString();
  const changeHref = `/${lang}/butlers/${butler.id}?date=${date}&type=${type}`;

  // The address can be edited or old, so check the dates again. Demo bookings
  // are checked in the browser, which knows whose they are.
  if (!isFree(butler.id, type, date, officeCalendar, settings, now)) return <NotFree href={changeHref} t={t} />;

  const days = bookingDays(butler.id, type, date).map(({ date, kind }) => ({
    date,
    kind,
    label: formatDate(date, lang),
  }));
  const lastDay = days.findLast((day) => day.kind === "work")!;
  const dates = type === "week" ? `${days[0].label} ${t.to} ${lastDay.label}` : days[0].label;
  const price = formatKwd(bookingPriceFils(type, settings), lang);
  const times = settings.startTimes.map((time) => ({
    value: time,
    label: formatHours(time, t.form.when.hours, lang),
    free: checkAvailability({ butlerId: butler.id, type, start: date, time }, officeCalendar, settings, now).ok,
  }));
  const own = <T extends { butlerId: string }>(items: T[]) => items.filter((item) => item.butlerId === butler.id);
  const office = {
    calendar: { days: own(officeCalendar.days), blocked: own(officeCalendar.blocked) },
    settings,
  };
  const others = butlers
    .filter((other) => other.id !== butler.id && isFree(other.id, type, date, calendar, settings, now))
    .slice(0, 3);

  return (
    <>
      <div className="flex items-center gap-5 rounded-3xl border border-forest/15 bg-white/50 p-5">
        <Portrait name={name} className="h-24 w-20 text-4xl" />
        <div>
          <h2 className="font-display text-2xl font-bold">{name}</h2>
          <p>{dates}</p>
          <p className="mt-1 font-semibold tabular-nums">
            {price}
            {settings.pricesAreSamples && (
              <span className="text-sm font-normal text-bronze"> ({t.samplePrice})</span>
            )}
          </p>
        </div>
      </div>
      <BookingGate accountHref={`/${lang}/account?${query}`} t={t}>
        <TakenCheck
          dates={{ butlerId: butler.id, type, start: date }}
          office={office}
          bookingHref={`/${lang}/bookings/details`}
          t={t}
          taken={
            <section className="mt-6 rounded-3xl bg-sand p-6">
              <h2 className="font-display text-2xl font-bold">{t.taken.title}</h2>
              <p className="mt-2 leading-7">{fill(t.taken.text, { name })}</p>
              <p className="mt-6 font-semibold">{others.length > 0 ? t.taken.others : t.taken.none}</p>
              <ul className="mt-2 divide-y divide-forest/15">
                {others.map((other) => (
                  <li key={other.id}>
                    <Link
                      href={`/${lang}/butlers/${other.id}?date=${date}&type=${type}`}
                      className="flex min-h-16 items-center gap-4 py-2 hover:underline"
                    >
                      <Portrait name={other.name[lang]} className="h-12 w-10 text-xl" />
                      <span className="font-medium">{other.name[lang]}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href={changeHref} className={`${mainLink} mt-5`}>
                {t.taken.changeDates}
              </Link>
              <p className="mt-5 text-sm leading-6 text-forest-soft">{t.taken.demo}</p>
            </section>
          }
        >
          <BookingForm
            // The rules must be accepted again for another butler or other dates.
            bookingKey={query}
            dates={{ butlerId: butler.id, type, start: date }}
            datesLabel={dates}
            office={office}
            price={price}
            locale={lang}
            butlerName={name}
            changeHref={changeHref}
            days={days}
            times={times}
            tasks={allTasks
              .filter((task) => butler.taskIds.includes(task.id))
              .map((task) => ({ id: task.id, name: task.name[lang] }))}
            t={t.form}
          />
        </TakenCheck>
      </BookingGate>
    </>
  );
}

const mainLink =
  "inline-flex min-h-12 items-center rounded-full bg-forest px-7 font-medium text-cream hover:bg-forest-soft";

function NotFree({ href, t }: { href: string; t: Dictionary["book"] }) {
  return (
    <>
      <p className="text-lg leading-8">{t.notFree}</p>
      <Link href={href} className={`${mainLink} mt-6`}>
        {t.chooseAgain}
      </Link>
    </>
  );
}

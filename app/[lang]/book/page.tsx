import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Portrait } from "@/components/portrait";
import { getButler, getCalendar, getSettings } from "@/lib/data";
import { getClock } from "@/lib/data/clock";
import { formatDate, getDictionary, hasLocale, type Locale } from "@/lib/i18n";
import { bookingDays } from "@/lib/rules/booking";
import { kuwaitDate } from "@/lib/rules/dates";
import { bookingPriceFils, formatKwd } from "@/lib/rules/money";
import { isFree, parseFilters } from "@/lib/rules/search";
import { BookingGate } from "./booking-gate";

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
  const { now, realNow } = await getClock();
  const [calendar, settings] = await Promise.all([getCalendar(kuwaitDate(realNow)), getSettings()]);

  // The address can be edited or old, so check the dates again.
  if (!butler || !date || !isFree(butler.id, type, date, calendar, settings, now)) {
    return (
      <>
        <p className="text-lg leading-8">{t.notFree}</p>
        <Link
          href={butler ? `/${lang}/butlers/${butler.id}` : `/${lang}/butlers`}
          className="mt-6 inline-flex min-h-12 items-center rounded-full bg-forest px-7 font-medium text-cream hover:bg-forest-soft"
        >
          {t.chooseAgain}
        </Link>
      </>
    );
  }

  const lastDay = bookingDays(butler.id, type, date).findLast((day) => day.kind === "work")!;
  const query = new URLSearchParams({ butler: butler.id, date, type }).toString();

  return (
    <>
      <div className="flex items-center gap-5 rounded-3xl border border-forest/15 bg-white/50 p-5">
        <Portrait name={butler.name[lang]} className="h-24 w-20 text-4xl" />
        <div>
          <h2 className="font-display text-2xl font-bold">{butler.name[lang]}</h2>
          <p>
            {formatDate(date, lang)}
            {type === "week" && ` ${t.to} ${formatDate(lastDay.date, lang)}`}
          </p>
          <p className="mt-1 font-semibold tabular-nums">
            {formatKwd(bookingPriceFils(type, settings), lang)}
            {settings.pricesAreSamples && (
              <span className="text-sm font-normal text-bronze"> ({t.samplePrice})</span>
            )}
          </p>
        </div>
      </div>
      <BookingGate accountHref={`/${lang}/account?${query}`} t={t} />
    </>
  );
}

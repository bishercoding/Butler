import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ButlerCard } from "@/components/butler-card";
import { REQUEST_MAX } from "@/lib/ai/booking-helper";
import { getButlers, getRatings, getSettings, getTasks } from "@/lib/data";
import { getToday } from "@/lib/data/today";
import { fill, formatDate, getDictionary, hasLocale, type Locale } from "@/lib/i18n";
import { addDays, kuwaitDate } from "@/lib/rules/dates";
import { filterButlers, isDateOpen, languageCodes, parseFilters } from "@/lib/rules/search";
import { Filters } from "./filters";
import { BookingHelper } from "./helper";

type Props = PageProps<"/[lang]/butlers">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDictionary(lang);
  return { title: `${t.butlers.title} | ${t.name}` };
}

export default async function ButlersPage({ params, searchParams }: Props) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang).butlers;

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-24 pt-8 sm:px-8 lg:pt-12">
      <h1 className="font-display text-4xl font-bold leading-tight sm:text-5xl">{t.title}</h1>
      <p className="mt-3 text-lg text-forest-soft">{t.text}</p>
      {/* Only shown once there is a key for the AI service. */}
      {process.env.OPENROUTER_API_KEY && (
        <BookingHelper locale={lang} maxLength={REQUEST_MAX} t={getDictionary(lang).helper} />
      )}
      <Suspense fallback={<p className="mt-10 min-h-dvh">{t.loading}</p>}>
        <Results lang={lang} searchParams={searchParams} />
      </Suspense>
      <p className="mt-10 text-sm text-forest-soft">{t.demoPeople}</p>
    </div>
  );
}

async function Results({ lang, searchParams }: { lang: Locale } & Pick<Props, "searchParams">) {
  const t = getDictionary(lang).butlers;
  const filters = parseFilters(await searchParams);
  const { now, calendar } = await getToday();
  const today = kuwaitDate(now);
  const [butlers, ratings, tasks, settings] = await Promise.all([
    getButlers(),
    getRatings(),
    getTasks(),
    getSettings(),
  ]);

  const tomorrow = addDays(today, 1);
  const minDate = isDateOpen(tomorrow, settings, now) ? tomorrow : addDays(today, 2);
  const maxDate = addDays(today, settings.maxDaysAhead);
  const closed = filters.date !== undefined && !isDateOpen(filters.date, settings, now);
  const found = closed ? [] : filterButlers(butlers, filters, calendar, settings, now);

  // Keep the chosen dates when a butler's page is opened.
  const query = new URLSearchParams();
  if (filters.date) query.set("date", filters.date);
  if (filters.type === "week") query.set("type", "week");

  const countText = !filters.date ? t.count : filters.type === "day" ? t.countDay : t.countWeek;
  const count = fill(countText, {
    count: found.length,
    date: filters.date ? formatDate(filters.date, lang) : "",
  });

  return (
    <>
      <div className="mt-8">
        <Filters
          filters={filters}
          minDate={minDate}
          maxDate={maxDate}
          t={t.filters}
          options={{
            type: [
              { value: "day", label: t.filters.day },
              { value: "week", label: t.filters.week },
            ],
            gender: [
              { value: "man", label: t.gender.man },
              { value: "woman", label: t.gender.woman },
            ],
            language: languageCodes.map((code) => ({ value: code, label: t.languages[code] })),
            task: tasks.map((task) => ({ value: task.id, label: task.name[lang] })),
          }}
        />
      </div>
      <h2 aria-live="polite" className="mt-10 text-xl font-semibold">
        {closed ? t.closedTitle : found.length === 0 ? t.noneTitle : count}
      </h2>
      {closed ? (
        <p className="mt-2 text-forest-soft">
          {fill(t.closedText, { from: formatDate(minDate, lang), to: formatDate(maxDate, lang) })}
        </p>
      ) : found.length === 0 ? (
        <p className="mt-2 text-forest-soft">{t.noneText}</p>
      ) : (
        <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {found.map((butler) => (
            <ButlerCard
              key={butler.id}
              butler={butler}
              rating={ratings[butler.id]}
              tasks={tasks}
              locale={lang}
              t={t}
              query={query.size > 0 ? `?${query}` : ""}
            />
          ))}
        </ul>
      )}
    </>
  );
}

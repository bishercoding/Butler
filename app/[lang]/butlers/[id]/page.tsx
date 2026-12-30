import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Portrait } from "@/components/portrait";
import { getButler, getButlers, getCalendar, getRatings, getReviews, getSettings, getTasks } from "@/lib/data";
import { getClock } from "@/lib/data/clock";
import type { Butler } from "@/lib/data/types";
import { fill, formatDate, formatMonth, getDictionary, hasLocale, listWeekdays, type Locale } from "@/lib/i18n";
import { kuwaitDate } from "@/lib/rules/dates";
import { formatKwd } from "@/lib/rules/money";
import { listFreeDates, parseFilters } from "@/lib/rules/search";
import { DatePicker, type PickerMonth } from "./date-picker";

type Props = PageProps<"/[lang]/butlers/[id]">;

// Wait for the butler before showing the page, so a wrong address gives a real
// "not found" answer. Every butler's page is built ahead of time, so it stays fast.
export const instant = false;

export async function generateStaticParams() {
  return (await getButlers()).map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, id } = await params;
  const butler = await getButler(id);
  if (!hasLocale(lang) || !butler) return {};
  return { title: `${butler.name[lang]} | ${getDictionary(lang).name}`, description: butler.bio[lang] };
}

export default async function ButlerPage({ params, searchParams }: Props) {
  const { lang, id } = await params;
  if (!hasLocale(lang)) notFound();
  const butler = await getButler(id);
  if (!butler) notFound();

  const [reviews, ratings, tasks] = await Promise.all([getReviews(id), getRatings(), getTasks()]);
  const rating = ratings[id];
  const { butlers: t, profile } = getDictionary(lang);
  const name = butler.name[lang];
  const facts = [
    { term: profile.languages, text: butler.languages.map((code) => t.languages[code]).join(lang === "ar" ? "، " : ", ") },
    { term: profile.experience, text: String(butler.yearsOfExperience) },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-24 pt-4 sm:px-8">
      <Link href={`/${lang}/butlers`} className="inline-flex min-h-11 items-center underline underline-offset-4">
        {profile.back}
      </Link>

      <div className="mt-6 grid gap-12 lg:grid-cols-[1fr_25rem] lg:grid-rows-[auto_1fr] lg:gap-16">
        <div>
          <div className="flex items-end gap-6">
            <Portrait name={name} className="h-40 w-32 text-6xl sm:h-52 sm:w-40 sm:text-7xl" />
            <div>
              <h1 className="font-display text-4xl font-bold sm:text-5xl">{name}</h1>
              <p className="mt-1 text-lg text-forest-soft">{t.gender[butler.gender]}</p>
              <p className="mt-2 text-sm font-medium text-bronze">
                {rating ? (
                  <>
                    <span aria-hidden="true">★ </span>
                    {fill(t.rating, { stars: rating.average.toFixed(1), count: rating.count })}
                  </>
                ) : (
                  t.newButler
                )}
              </p>
            </div>
          </div>
          <p className="mt-8 max-w-xl text-xl leading-9">{butler.bio[lang]}</p>

          <dl className="mt-8 grid max-w-xl gap-6 sm:grid-cols-2">
            {facts.map((fact) => (
              <div key={fact.term}>
                <dt className="text-sm text-forest-soft">{fact.term}</dt>
                <dd className="mt-1 font-medium">{fact.text}</dd>
              </div>
            ))}
          </dl>

          <h2 className="mt-12 font-display text-2xl font-bold">{fill(profile.tasks, { name })}</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {tasks
              .filter((task) => butler.taskIds.includes(task.id))
              .map((task) => (
                <li key={task.id} className="rounded-full bg-sand px-4 py-2">
                  {task.name[lang]}
                </li>
              ))}
          </ul>
        </div>

        <aside className="rounded-3xl bg-sand p-5 sm:p-6 lg:row-span-2 lg:self-start">
          <Suspense fallback={<p className="min-h-[44rem]">{profile.picker.loading}</p>}>
            <Picker lang={lang} butler={butler} searchParams={searchParams} />
          </Suspense>
        </aside>

        <section>
          <h2 className="font-display text-2xl font-bold">{profile.reviews}</h2>
          {reviews.length === 0 ? (
            <p className="mt-4 text-forest-soft">{fill(profile.noReviews, { name })}</p>
          ) : (
            <ul className="mt-2 max-w-xl divide-y divide-forest/15">
              {reviews.map((review) => (
                <li key={review.id} className="py-5">
                  <p className="flex flex-wrap items-baseline gap-x-3">
                    <span className="font-semibold">{review.author[lang]}</span>
                    <span className="text-bronze" role="img" aria-label={fill(profile.stars, { stars: review.stars })}>
                      {"★".repeat(review.stars)}
                      <span className="opacity-30">{"★".repeat(5 - review.stars)}</span>
                    </span>
                  </p>
                  <p className="mt-1.5 leading-7">{review.comment[lang]}</p>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-6 text-sm text-forest-soft">{t.demoPeople}</p>
        </section>
      </div>
    </div>
  );
}

type PickerProps = { lang: Locale; butler: Butler } & Pick<Props, "searchParams">;

async function Picker({ lang, butler, searchParams }: PickerProps) {
  const { date, type } = parseFilters(await searchParams);
  const { now, realNow } = await getClock();
  const [calendar, settings] = await Promise.all([getCalendar(kuwaitDate(realNow)), getSettings()]);

  // Dates are written out here, so every browser shows the same words.
  const dates = listFreeDates(butler.id, calendar, settings, now).map((item) => ({
    ...item,
    label: formatDate(item.date, lang),
  }));
  const months: PickerMonth[] = [...new Set(dates.map((item) => item.date.slice(0, 7)))].map((key) => {
    const [year, month] = key.split("-").map(Number);
    return {
      key,
      label: formatMonth(key, lang),
      offset: new Date(Date.UTC(year, month - 1, 1)).getUTCDay(),
      length: new Date(Date.UTC(year, month, 0)).getUTCDate(),
    };
  });

  return (
    <DatePicker
      // Start again if the day changes, because the list of dates is different.
      key={dates[0].date}
      bookHref={`/${lang}/book?butler=${butler.id}`}
      dates={dates}
      months={months}
      weekdays={listWeekdays(lang)}
      initialDate={date}
      initialType={type}
      prices={{
        day: formatKwd(settings.dayPriceFils, lang),
        week: formatKwd(settings.weekPriceFils, lang),
      }}
      pricesAreSamples={settings.pricesAreSamples}
      t={getDictionary(lang).profile.picker}
    />
  );
}

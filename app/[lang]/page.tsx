import Link from "next/link";
import { notFound } from "next/navigation";
import { ButlerCard } from "@/components/butler-card";
import { getButlers, getRatings, getSettings, getTasks } from "@/lib/data";
import { fill, getDictionary, hasLocale } from "@/lib/i18n";
import { formatKwd } from "@/lib/rules/money";

const container = "mx-auto w-full max-w-6xl px-5 sm:px-8";
const sectionTitle = "font-display text-3xl font-bold leading-tight sm:text-4xl";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  const [butlers, ratings, tasks, settings] = await Promise.all([
    getButlers(),
    getRatings(),
    getTasks(),
    getSettings(),
  ]);
  const prices = [
    { name: t.prices.day, text: t.prices.dayText, fils: settings.dayPriceFils },
    { name: t.prices.week, text: t.prices.weekText, fils: settings.weekPriceFils },
  ];

  return (
    <>
      <section className={`${container} grid items-center gap-12 pb-20 pt-8 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:pb-28 lg:pt-14`}>
        <div>
          <h1 className="max-w-xl text-balance font-display text-5xl font-bold leading-[1.15] sm:text-6xl">
            {t.hero.title}
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-8 text-forest-soft">{t.hero.text}</p>
          <Link
            href={`/${lang}/butlers`}
            className="mt-9 inline-flex min-h-12 items-center rounded-full bg-forest px-7 font-medium text-cream hover:bg-forest-soft"
          >
            {t.hero.action}
          </Link>
        </div>

        <div className="rounded-t-[10rem] rounded-b-3xl bg-forest px-7 pb-9 pt-20 text-cream sm:px-12 sm:pt-24">
          <h2 className="text-center font-display text-2xl font-semibold text-gold">{t.day.title}</h2>
          <ol className="mt-7 divide-y divide-cream/15">
            {t.day.items.map((item) => (
              <li key={item.time} className="grid grid-cols-[5.5rem_1fr] gap-3 py-4">
                <span className="tabular-nums text-gold">{item.time}</span>
                <span>{item.task}</span>
              </li>
            ))}
          </ol>
          <p className="border-t border-gold pt-5 text-center">{t.day.end}</p>
        </div>
      </section>

      <section id="how" className="bg-sand py-20">
        <div className={container}>
          <h2 className={sectionTitle}>{t.how.title}</h2>
          <ol className="mt-10 grid gap-10 md:grid-cols-3">
            {t.how.steps.map((step, index) => (
              <li key={step.title}>
                <span className="font-display text-4xl font-bold text-bronze" aria-hidden="true">
                  {index + 1}
                </span>
                <h3 className="mt-3 text-xl font-semibold">{step.title}</h3>
                <p className="mt-2 max-w-sm leading-7 text-forest-soft">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="tasks" className={`${container} grid gap-10 py-20 lg:grid-cols-[1fr_2fr] lg:gap-16`}>
        <div>
          <h2 className={sectionTitle}>{t.tasks.title}</h2>
          <p className="mt-5 max-w-sm leading-7 text-forest-soft">{t.tasks.note}</p>
        </div>
        <ul className="grid gap-x-12 sm:grid-cols-2">
          {t.tasks.items.map((task) => (
            <li key={task.title} className="border-t border-forest/20 py-6">
              <h3 className="text-xl font-semibold">{task.title}</h3>
              <p className="mt-1.5 leading-7 text-forest-soft">{task.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="prices" className="bg-sand py-20">
        <div className={`${container} grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-16`}>
          <div>
            <h2 className={sectionTitle}>{t.prices.title}</h2>
            {settings.pricesAreSamples && (
              <p className="mt-5 max-w-sm font-medium text-bronze">{t.prices.sample}</p>
            )}
          </div>
          <div>
            <dl className="grid gap-8 sm:grid-cols-2">
              {prices.map((price) => (
                <div key={price.name}>
                  <dt className="text-xl font-semibold">{price.name}</dt>
                  <dd className="mt-2 font-display text-4xl font-bold tabular-nums">
                    {formatKwd(price.fils, lang)}
                  </dd>
                  <dd className="mt-2 text-forest-soft">{price.text}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-8 leading-7 text-forest-soft">
              {fill(t.prices.note, { price: formatKwd(settings.overtimeHourFils, lang) })}
            </p>
          </div>
        </div>
      </section>

      <section className={`${container} py-20`}>
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h2 className={sectionTitle}>{t.team.title}</h2>
          <Link href={`/${lang}/butlers`} className="py-2 font-medium underline underline-offset-8">
            {t.team.action}
          </Link>
        </div>
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {butlers.slice(0, 3).map((butler) => (
            <ButlerCard
              key={butler.id}
              butler={butler}
              rating={ratings[butler.id]}
              tasks={tasks}
              locale={lang}
              t={t.butlers}
            />
          ))}
        </ul>
      </section>

      <section id="rules" className="on-dark bg-forest py-20 text-cream">
        <div className={container}>
          <h2 className={sectionTitle}>{t.rules.title}</h2>
          <dl className="mt-10 grid gap-x-12 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {t.rules.items.map((rule) => (
              <div key={rule.term}>
                <dt className="font-display text-xl font-semibold text-gold">{rule.term}</dt>
                <dd className="mt-1 leading-7">{rule.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}

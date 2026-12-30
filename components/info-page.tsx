import { infoTexts, type InfoPage as Page } from "@/content/info";
import { getSettings } from "@/lib/data";
import { fill, getDictionary, type Locale } from "@/lib/i18n";
import { formatKwd } from "@/lib/rules/money";

/** One text page: help, rules or privacy. */
export async function InfoPage({ locale, page }: { locale: Locale; page: Page }) {
  const settings = await getSettings();
  const t = getDictionary(locale).info;
  const values = {
    hours: settings.freeCancelHours,
    minutes: settings.holdMinutes,
    extra: formatKwd(settings.overtimeHourFils, locale),
  };

  return (
    <div className="mx-auto w-full max-w-2xl px-5 pb-24 pt-8 sm:px-8 lg:pt-12">
      <h1 className="font-display text-4xl font-bold sm:text-5xl">{t[page]}</h1>
      {page !== "help" && <p className="mt-4 rounded-xl border border-bronze/50 bg-gold/20 px-4 py-3 text-sm leading-6">{t.draft}</p>}
      {infoTexts[locale][page].map((section) => (
        <section key={section.title} className="mt-8">
          <h2 className="text-xl font-semibold">{section.title}</h2>
          {section.text.map((text) => (
            <p key={text} className="mt-2 leading-8">
              {fill(text, values)}
            </p>
          ))}
        </section>
      ))}
    </div>
  );
}

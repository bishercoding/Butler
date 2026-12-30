import type { Dictionary } from "@/content/en";
import type { Butler, Rating, Task } from "@/lib/data/types";
import { fill, type Locale } from "@/lib/i18n";

type Props = {
  butler: Butler;
  rating: Rating | undefined;
  tasks: Task[];
  locale: Locale;
  t: Dictionary["butlers"];
};

export function ButlerCard({ butler, rating, tasks, locale, t }: Props) {
  const separator = locale === "ar" ? "، " : ", ";
  const languages = butler.languages.map((code) => t.languages[code]).join(separator);

  return (
    <li className="flex flex-col rounded-3xl border border-forest/15 bg-white/50 p-6">
      <div className="flex items-end gap-5">
        {/* Stands in for the photo until there are real ones. */}
        <span
          aria-hidden="true"
          className="flex h-24 w-20 shrink-0 items-center justify-center rounded-t-full rounded-b-xl bg-forest font-display text-4xl font-bold text-gold"
        >
          {butler.name[locale].charAt(0)}
        </span>
        <div>
          <h3 className="font-display text-2xl font-bold">{butler.name[locale]}</h3>
          <p className="text-forest-soft">{t.gender[butler.gender]}</p>
        </div>
      </div>
      <p className="mt-5 text-sm font-medium text-bronze">
        {rating ? (
          <>
            <span aria-hidden="true">★ </span>
            {fill(t.rating, { stars: rating.average.toFixed(1), count: rating.count })}
          </>
        ) : (
          t.newButler
        )}
      </p>
      <p className="mt-2 leading-7">{butler.bio[locale]}</p>
      <p className="mt-4 text-sm leading-6 text-forest-soft">
        {fill(t.speaks, { languages })}
        <br />
        {fill(t.experience, { years: butler.yearsOfExperience })}
      </p>
      <ul className="mt-auto flex flex-wrap gap-2 pt-5 text-sm">
        {tasks
          .filter((task) => butler.taskIds.includes(task.id))
          .map((task) => (
            <li key={task.id} className="rounded-full bg-sand px-3 py-1">
              {task.name[locale]}
            </li>
          ))}
      </ul>
    </li>
  );
}

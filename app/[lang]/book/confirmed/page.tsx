import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getButlers } from "@/lib/data";
import { getDictionary, hasLocale } from "@/lib/i18n";
import { Confirmation } from "./confirmation";

type Props = PageProps<"/[lang]/book/confirmed">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDictionary(lang);
  return { title: `${t.book.confirmed.title} | ${t.name}` };
}

export default async function ConfirmedPage({ params }: Props) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { book: t } = getDictionary(lang);
  const names = Object.fromEntries((await getButlers()).map((butler) => [butler.id, butler.name[lang]]));

  return (
    <div className="mx-auto w-full max-w-xl px-5 pb-28 pt-8 sm:px-8 lg:pt-12">
      <Suspense fallback={<p>{t.confirmed.loading}</p>}>
        <Confirmation locale={lang} names={names} hours={t.form.when.hours} to={t.to} labels={t.form.done} t={t.confirmed} />
      </Suspense>
    </div>
  );
}

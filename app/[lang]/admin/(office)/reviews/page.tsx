import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getOfficePeople } from "@/lib/data/office";
import { ReviewList } from "./review-list";
import { getDictionary, hasLocale, type Locale } from "@/lib/i18n";

type Props = PageProps<"/[lang]/admin/reviews">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDictionary(lang);
  return { title: `${t.admin.nav.reviews} | ${t.name}` };
}

export default async function AdminReviewsPage({ params }: Props) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return (
    <Suspense fallback={<p>{getDictionary(lang).admin.loading}</p>}>
      <Reviews lang={lang} />
    </Suspense>
  );
}

async function Reviews({ lang }: { lang: Locale }) {
  const { reviews, butlers } = await getOfficePeople(lang);
  const names = Object.fromEntries(butlers.map((item) => [item.id, lang === "ar" ? item.nameAr : item.nameEn]));
  return <ReviewList reviews={reviews} names={names} t={getDictionary(lang).admin} />;
}

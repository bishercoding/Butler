import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";
import { officeButton } from "@/components/office-form";
import { Portrait } from "@/components/portrait";
import { getOfficePeople } from "@/lib/data/office";
import { photoUrl } from "@/lib/data/supabase";
import { getDictionary, hasLocale, type Locale } from "@/lib/i18n";

type Props = PageProps<"/[lang]/admin/butlers">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDictionary(lang);
  return { title: `${t.admin.nav.butlers} | ${t.name}` };
}

export default async function AdminButlersPage({ params }: Props) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return (
    <Suspense fallback={<p>{getDictionary(lang).admin.loading}</p>}>
      <Butlers lang={lang} />
    </Suspense>
  );
}

async function Butlers({ lang }: { lang: Locale }) {
  const { butlers } = await getOfficePeople(lang);
  const t = getDictionary(lang).admin;

  return (
    <>
      <Link href={`/${lang}/admin/butlers/edit`} className={officeButton}>
        {t.butlers.add}
      </Link>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {butlers.map((butler) => {
          const name = lang === "ar" ? butler.nameAr : butler.nameEn;
          return (
            <li key={butler.id}>
              <Link
                href={`/${lang}/admin/butlers/edit?butler=${butler.id}`}
                className="flex items-center gap-4 rounded-3xl border border-forest/15 bg-white/50 p-4 hover:border-forest"
              >
                <Portrait name={name} photo={butler.photo && photoUrl(butler.photo)} className="h-20 w-16 text-3xl" />
                <span>
                  <span className="block font-display text-xl font-bold">{name}</span>
                  {!butler.active && <span className="text-sm font-medium text-bronze">{t.butlers.hidden}</span>}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}

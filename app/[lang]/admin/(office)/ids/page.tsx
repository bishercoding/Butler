import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getOfficePeople } from "@/lib/data/office";
import { IdChecks } from "./id-checks";
import { getDictionary, hasLocale, type Locale } from "@/lib/i18n";

type Props = PageProps<"/[lang]/admin/ids">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDictionary(lang);
  return { title: `${t.admin.nav.ids} | ${t.name}` };
}

export default async function AdminIdsPage({ params }: Props) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return (
    <Suspense fallback={<p>{getDictionary(lang).admin.loading}</p>}>
      <Ids lang={lang} />
    </Suspense>
  );
}

async function Ids({ lang }: { lang: Locale }) {
  return <IdChecks ids={(await getOfficePeople(lang)).ids} t={getDictionary(lang).admin} />;
}

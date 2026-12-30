import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";
import { getTasks } from "@/lib/data";
import { getOfficePeople } from "@/lib/data/office";
import { ButlerForm } from "./butler-form";
import { DaysOff } from "./days-off";
import { getDictionary, hasLocale, type Locale } from "@/lib/i18n";

type Props = PageProps<"/[lang]/admin/butlers/edit">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDictionary(lang);
  return { title: `${t.admin.nav.butlers} | ${t.name}` };
}

export default async function EditButlerPage({ params, searchParams }: Props) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return (
    <Suspense fallback={<p>{getDictionary(lang).admin.loading}</p>}>
      <Editor lang={lang} searchParams={searchParams} />
    </Suspense>
  );
}

async function Editor({ lang, searchParams }: { lang: Locale } & Pick<Props, "searchParams">) {
  const [{ butlers }, tasks, { butler: id }] = await Promise.all([getOfficePeople(lang), getTasks(), searchParams]);
  const { admin: t, butlers: labels } = getDictionary(lang);
  const butler = butlers.find((item) => item.id === id);
  if (id && !butler) notFound();

  return (
    <>
      <Link href={`/${lang}/admin/butlers`} className="inline-flex min-h-11 items-center underline underline-offset-4">
        {t.butlers.back}
      </Link>
      <div className="mt-2 grid gap-10 lg:grid-cols-[1fr_22rem] lg:gap-16">
        <ButlerForm
          key={butler?.id ?? "new"}
          butler={butler}
          tasks={tasks.map((task) => ({ id: task.id, name: task.name[lang] }))}
          locale={lang}
          labels={labels}
          t={t}
        />
        {butler && <DaysOff butlerId={butler.id} days={butler.daysOff} locale={lang} t={t} />}
      </div>
    </>
  );
}

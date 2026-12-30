import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getSettings, getTasks } from "@/lib/data";
import { requireStaff } from "@/lib/data/office";
import { SettingsForm } from "./settings-form";
import { getDictionary, hasLocale, type Locale } from "@/lib/i18n";

type Props = PageProps<"/[lang]/admin/settings">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDictionary(lang);
  return { title: `${t.admin.nav.settings} | ${t.name}` };
}

export default async function AdminSettingsPage({ params }: Props) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return (
    <Suspense fallback={<p>{getDictionary(lang).admin.loading}</p>}>
      <OfficeSettings lang={lang} />
    </Suspense>
  );
}

async function OfficeSettings({ lang }: { lang: Locale }) {
  await requireStaff(lang);
  const [settings, tasks] = await Promise.all([getSettings(), getTasks()]);
  return <SettingsForm settings={settings} tasks={tasks} t={getDictionary(lang).admin} />;
}

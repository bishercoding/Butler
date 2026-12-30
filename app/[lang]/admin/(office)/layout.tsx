import { notFound } from "next/navigation";
import { signOutOfOffice } from "@/lib/data/office-actions";
import { getDictionary, hasLocale } from "@/lib/i18n";
import { AdminNav } from "./admin-nav";

export default async function AdminLayout({ children, params }: LayoutProps<"/[lang]/admin">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang).admin;

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-28 pt-6 sm:px-8">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-display text-4xl font-bold">{t.title}</h1>
        <form action={signOutOfOffice}>
          <input type="hidden" name="locale" value={lang} />
          <button className="min-h-11 font-medium underline underline-offset-4">{t.signOut}</button>
        </form>
      </div>
      <p className="mt-3 max-w-3xl rounded-xl border border-bronze/50 bg-gold/20 px-4 py-3 text-sm leading-6">{t.demo}</p>
      <AdminNav locale={lang} t={t.nav} />
      <div className="mt-8">{children}</div>
    </div>
  );
}

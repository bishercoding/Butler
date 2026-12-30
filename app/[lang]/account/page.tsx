import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getDictionary, hasLocale } from "@/lib/i18n";
import { AccountFlow } from "./account-flow";

type Props = PageProps<"/[lang]/account">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDictionary(lang);
  return { title: `${t.account.title} | ${t.name}` };
}

export default async function AccountPage({ params }: Props) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang).account;

  return (
    <div className="mx-auto w-full max-w-xl px-5 pb-28 pt-8 sm:px-8 lg:pt-12">
      <h1 className="font-display text-4xl font-bold leading-tight sm:text-5xl">{t.title}</h1>
      <div className="mt-8">
        <Suspense fallback={<p>{t.loading}</p>}>
          <AccountFlow locale={lang} t={t} />
        </Suspense>
      </div>
    </div>
  );
}

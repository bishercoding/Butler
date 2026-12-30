"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { getDictionary } from "@/lib/i18n";

export default function NotFound() {
  const { lang } = useParams<{ lang: string }>();
  const locale = lang === "ar" ? "ar" : "en";
  const t = getDictionary(locale).notFound;

  return (
    <section className="mx-auto w-full max-w-6xl px-5 py-24 sm:px-8">
      <h1 className="font-display text-4xl font-bold">{t.title}</h1>
      <p className="mt-4 text-lg text-forest-soft">{t.text}</p>
      <Link
        href={`/${locale}`}
        className="mt-8 inline-flex min-h-12 items-center rounded-full bg-forest px-7 font-medium text-cream hover:bg-forest-soft"
      >
        {t.action}
      </Link>
    </section>
  );
}

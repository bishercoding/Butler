"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import type { Locale } from "@/lib/i18n";

/** Opens the same page in the other language. */
export function LanguageLink({ locale, query = "" }: { locale: Locale; query?: string }) {
  const pathname = usePathname();
  const other = locale === "en" ? "ar" : "en";
  const path = pathname.replace(/^\/(en|ar)(?=\/|$)/, `/${other}`);

  return (
    <Link
      href={query ? `${path}?${query}` : path}
      lang={other}
      hrefLang={other}
      className="inline-flex min-h-11 items-center rounded-full border border-forest/30 px-5 font-medium hover:bg-sand"
    >
      {other === "ar" ? "العربية" : "English"}
    </Link>
  );
}

/** The same link, also keeping filters from the address. */
export function LanguageSwitch({ locale }: { locale: Locale }) {
  return <LanguageLink locale={locale} query={useSearchParams().toString()} />;
}

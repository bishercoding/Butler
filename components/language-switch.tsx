"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Locale } from "@/lib/i18n";

// Opens the same page in the other language.
export function LanguageSwitch({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const other = locale === "en" ? "ar" : "en";

  return (
    <Link
      href={pathname.replace(/^\/(en|ar)(?=\/|$)/, `/${other}`)}
      lang={other}
      hrefLang={other}
      className="inline-flex min-h-11 items-center rounded-full border border-forest/30 px-5 font-medium hover:bg-sand"
    >
      {other === "ar" ? "العربية" : "English"}
    </Link>
  );
}

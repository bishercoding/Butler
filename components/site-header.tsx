import Link from "next/link";
import { Suspense } from "react";
import type { Dictionary } from "@/content/en";
import type { Locale } from "@/lib/i18n";
import { AccountLink } from "./account-link";
import { LanguageLink, LanguageSwitch } from "./language-switch";
import { Logo } from "./logo";

export function SiteHeader({ locale, t }: { locale: Locale; t: Dictionary }) {
  const sections = [
    { id: "how", label: t.nav.how },
    { id: "tasks", label: t.nav.tasks },
    { id: "rules", label: t.nav.rules },
  ];
  const linkStyle = "py-2 underline-offset-8 hover:underline";

  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-5 py-5 sm:px-8">
      <Link href={`/${locale}`} className="inline-flex min-h-11 items-center">
        <Logo name={t.name} />
      </Link>
      <nav aria-label={t.nav.label} className="flex gap-8 max-[22rem]:hidden">
        <Link href={`/${locale}/butlers`} className={linkStyle}>
          {t.nav.butlers}
        </Link>
        {sections.map((link) => (
          <Link
            key={link.id}
            href={`/${locale}#${link.id}`}
            className={`${linkStyle} hidden md:block`}
          >
            {link.label}
          </Link>
        ))}
      </nav>
      <div className="flex items-center gap-1 md:gap-2">
        <AccountLink locale={locale} t={t.nav} />
        <Suspense fallback={<LanguageLink locale={locale} />}>
          <LanguageSwitch locale={locale} />
        </Suspense>
      </div>
    </header>
  );
}

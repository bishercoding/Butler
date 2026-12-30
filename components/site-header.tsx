import Link from "next/link";
import type { Dictionary } from "@/content/en";
import type { Locale } from "@/lib/i18n";
import { LanguageSwitch } from "./language-switch";
import { Logo } from "./logo";

export function SiteHeader({ locale, t }: { locale: Locale; t: Dictionary }) {
  const links = [
    { id: "how", label: t.nav.how },
    { id: "tasks", label: t.nav.tasks },
    { id: "rules", label: t.nav.rules },
  ];

  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-6 px-5 py-5 sm:px-8">
      <Link href={`/${locale}`} className="inline-flex min-h-11 items-center">
        <Logo name={t.name} />
      </Link>
      <nav aria-label={t.nav.label} className="hidden gap-8 md:flex">
        {links.map((link) => (
          <Link
            key={link.id}
            href={`/${locale}#${link.id}`}
            className="py-2 underline-offset-8 hover:underline"
          >
            {link.label}
          </Link>
        ))}
      </nav>
      <LanguageSwitch locale={locale} />
    </header>
  );
}

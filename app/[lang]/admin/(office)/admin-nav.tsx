"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Dictionary } from "@/content/en";
import type { Locale } from "@/lib/i18n";

export function AdminNav({ locale, t }: { locale: Locale; t: Dictionary["admin"]["nav"] }) {
  const pathname = usePathname();
  const base = `/${locale}/admin`;
  const links = [
    { href: base, label: t.today, current: pathname === base },
    { href: `${base}/bookings`, label: t.bookings, current: pathname.startsWith(`${base}/bookings`) },
    { href: `${base}/calendar`, label: t.calendar, current: pathname === `${base}/calendar` },
    { href: `${base}/butlers`, label: t.butlers, current: pathname.startsWith(`${base}/butlers`) },
    { href: `${base}/ids`, label: t.ids, current: pathname === `${base}/ids` },
    { href: `${base}/reviews`, label: t.reviews, current: pathname === `${base}/reviews` },
    { href: `${base}/settings`, label: t.settings, current: pathname === `${base}/settings` },
  ];

  return (
    <nav aria-label={t.label} className="mt-5 flex overflow-x-auto border-b border-forest/20">
      {links.map(({ href, label, current }) => (
        <Link
          key={href}
          href={href}
          aria-current={current ? "page" : undefined}
          className="inline-flex shrink-0 min-h-12 items-center border-b-3 border-transparent px-4 font-medium hover:bg-sand aria-[current=page]:border-forest"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}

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
  ];

  return (
    <nav aria-label={t.label} className="mt-5 flex gap-1 border-b border-forest/20">
      {links.map(({ href, label, current }) => (
        <Link
          key={href}
          href={href}
          aria-current={current ? "page" : undefined}
          className="-mb-px inline-flex min-h-12 items-center border-b-3 border-transparent px-4 font-medium hover:bg-sand aria-[current=page]:border-forest"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}

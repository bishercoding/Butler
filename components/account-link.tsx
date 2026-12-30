"use client";

import Link from "next/link";
import { useCustomer } from "@/lib/data/customer";
import type { Locale } from "@/lib/i18n";

type Props = { locale: Locale; t: Record<"signUp" | "account", string> };

export function AccountLink({ locale, t }: Props) {
  const label = useCustomer()?.account.customer ? t.account : t.signUp;

  return (
    <Link
      href={`/${locale}/account`}
      className="inline-flex size-11 items-center justify-center rounded-full hover:bg-sand md:w-auto md:px-4"
    >
      <svg viewBox="0 0 20 20" aria-hidden="true" className="size-6 fill-none stroke-current stroke-[1.6] md:hidden">
        <circle cx="10" cy="6.5" r="3.5" />
        <path d="M3 17.5c.6-3.6 3.4-5.5 7-5.5s6.4 1.9 7 5.5" strokeLinecap="round" />
      </svg>
      <span className="sr-only md:not-sr-only">{label}</span>
    </Link>
  );
}

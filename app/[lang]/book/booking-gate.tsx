"use client";

import Link from "next/link";
import type { Dictionary } from "@/content/en";
import { useAccount } from "@/lib/data/account";
import { bookingStop } from "@/lib/rules/account";

type Props = { accountHref: string; t: Dictionary["book"] };

/** Stops people who cannot book yet, and says what to do. */
export function BookingGate({ accountHref, t }: Props) {
  const account = useAccount();
  if (!account) return <p className="mt-8">{t.loading}</p>;

  const stop = bookingStop(account);
  const { title, text, action } = stop ? t.stops[stop] : { ...t.ready, action: null };

  return (
    <section aria-live="polite" className="mt-6 rounded-3xl bg-sand p-6">
      <h2 className="font-display text-2xl font-bold">{title}</h2>
      <p className="mt-2 leading-7">{text}</p>
      {action && (
        <Link
          href={accountHref}
          className="mt-5 inline-flex min-h-12 items-center rounded-full bg-forest px-7 font-medium text-cream hover:bg-forest-soft"
        >
          {action}
        </Link>
      )}
    </section>
  );
}

"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import type { Dictionary } from "@/content/en";
import { sendSampleId, signOut, useCustomer } from "@/lib/data/customer";
import type { Account } from "@/lib/data/types";
import type { Locale } from "@/lib/i18n";
import { SignIn } from "./sign-in";

type Text = Dictionary["account"];

const mainButton =
  "inline-flex min-h-12 w-full items-center justify-center rounded-full bg-forest px-7 font-medium text-cream hover:bg-forest-soft sm:w-auto";
const linkButton = "min-h-11 font-medium underline underline-offset-4";

export function AccountFlow({ locale, t }: { locale: Locale; t: Text }) {
  const customer = useCustomer();
  // Set when someone came here from a booking, so they can go back to it.
  const query = useSearchParams().toString();
  const bookingHref = query ? `/${locale}/book?${query}` : null;

  if (!customer) return <p>{t.loading}</p>;
  if (customer.failed) return <p role="alert">{t.failed}</p>;
  if (!customer.account.customer) return <SignIn locale={locale} needsDetails={customer.signedIn} t={t} />;
  return <Profile account={customer.account} locale={locale} t={t} bookingHref={bookingHref} />;
}

type ProfileProps = { account: Account; locale: Locale; t: Text; bookingHref: string | null };

function Profile({ account, locale, t, bookingHref }: ProfileProps) {
  const { customer, idCheck } = account;
  const status = idCheck?.status ?? "none";
  const canSend = status === "none" || status === "rejected";

  return (
    <div>
      <p className="text-xl font-semibold">{customer?.name}</p>
      <p dir="ltr" className="tabular-nums text-forest-soft rtl:text-right">
        +965 {customer?.phone.slice(0, 4)} {customer?.phone.slice(4)}
      </p>

      <section className="mt-8 rounded-3xl bg-sand p-6" aria-live="polite">
        <h2 className="font-display text-2xl font-bold">{t.id[status].title}</h2>
        <p className="mt-2 leading-7">{(status === "rejected" && idCheck?.reason) || t.id[status].text}</p>
        {canSend && (
          <>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <SampleCard label={t.id.front} sample={t.id.sample} />
              <SampleCard label={t.id.back} sample={t.id.sample} back />
            </div>
            <DemoNote>{t.id.demo}</DemoNote>
            <button type="button" onClick={sendSampleId} className={`${mainButton} mt-5`}>
              {status === "none" ? t.id.action : t.id.again}
            </button>
          </>
        )}
        {status === "waiting" && <DemoNote>{t.id.waitingDemo}</DemoNote>}
        {status === "approved" && (
          <Link href={bookingHref ?? `/${locale}/butlers`} className={`${mainButton} mt-5`}>
            {bookingHref ? t.id.continue : t.id.browse}
          </Link>
        )}
      </section>

      <div className="mt-6 flex items-center gap-6">
        <Link href={`/${locale}/bookings`} className={`${linkButton} inline-flex items-center`}>
          {t.bookings}
        </Link>
        <button type="button" onClick={signOut} className={linkButton}>
          {t.signOut}
        </button>
      </div>
    </div>
  );
}

/** An invented card. It does not copy the look of a real Civil ID. */
function SampleCard({ label, sample, back }: { label: string; sample: string; back?: boolean }) {
  return (
    <figure>
      <div className="relative flex aspect-8/5 items-center gap-3 overflow-hidden rounded-xl border border-forest/30 bg-cream p-3" aria-hidden="true">
        {!back && <span className="h-3/5 w-1/4 rounded-md bg-forest/20" />}
        <span className="flex flex-1 flex-col gap-2">
          <span className="h-1.5 w-full rounded bg-forest/20" />
          <span className="h-1.5 w-3/4 rounded bg-forest/20" />
          <span className="h-1.5 w-1/2 rounded bg-forest/20" />
        </span>
        <span className="absolute inset-0 flex -rotate-12 items-center justify-center text-xl font-bold text-bronze">
          {sample}
        </span>
      </div>
      <figcaption className="mt-1.5 text-sm">{label}</figcaption>
    </figure>
  );
}

function DemoNote({ children }: { children: ReactNode }) {
  return <p className="mt-4 rounded-xl border border-bronze/50 bg-gold/20 px-4 py-3 text-sm leading-6">{children}</p>;
}

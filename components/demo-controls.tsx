"use client";

import Link from "next/link";
import { useState } from "react";
import type { Dictionary } from "@/content/en";
import { decideOwnId, signOut, useCustomer } from "@/lib/data/customer";
import type { Locale } from "@/lib/i18n";

const buttonStyle =
  "min-h-11 rounded-full border border-cream/40 px-4 text-sm font-medium hover:bg-forest-soft disabled:opacity-40 disabled:hover:bg-transparent";

/** Lets one visitor try the whole demo alone. It only changes their own account. */
export function DemoControls({ locale, t }: { locale: Locale; t: Dictionary["demoControls"] }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="on-dark fixed bottom-4 end-4 z-10 flex max-w-[calc(100vw-2rem)] flex-col items-end gap-2">
      {open && <Panel locale={locale} t={t} />}
      <button
        type="button"
        aria-expanded={open}
        aria-controls="demo-controls"
        onClick={() => setOpen(!open)}
        className="min-h-11 rounded-full bg-forest px-5 text-sm font-medium text-cream shadow-lg ring-2 ring-gold"
      >
        {open ? t.close : t.title}
      </button>
    </div>
  );
}

function Panel({ locale, t }: { locale: Locale; t: Dictionary["demoControls"] }) {
  const customer = useCustomer();
  const status = customer?.account.idCheck?.status;

  return (
    <section
      id="demo-controls"
      aria-label={t.title}
      className="max-h-[70dvh] w-80 max-w-full overflow-y-auto rounded-2xl bg-forest p-5 text-cream shadow-xl"
    >
      <h2 className="font-semibold text-gold">{t.idTitle}</h2>
      <p className="mt-1 text-sm" aria-live="polite">
        {status ? t.idStatus[status] : t.idStatus.none}
      </p>
      <div className="mt-3 flex gap-2">
        <button type="button" className={buttonStyle} disabled={!status || status === "approved"} onClick={() => decideOwnId("approved")}>
          {t.approve}
        </button>
        <button type="button" className={buttonStyle} disabled={!status || status === "rejected"} onClick={() => decideOwnId("rejected")}>
          {t.reject}
        </button>
      </div>

      <h2 className="mt-6 font-semibold text-gold">{t.officeTitle}</h2>
      <Link href={`/${locale}/admin`} className={`${buttonStyle} mt-3 inline-flex items-center`}>
        {t.office}
      </Link>

      <h2 className="mt-6 font-semibold text-gold">{t.resetTitle}</h2>
      <button type="button" className={`${buttonStyle} mt-3`} disabled={!customer?.account.customer} onClick={signOut}>
        {t.reset}
      </button>
    </section>
  );
}

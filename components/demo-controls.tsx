"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { decideId, getDemoNow, resetDemo, setDemoNow, useAccount } from "@/lib/data/account";
import { clearBookings } from "@/lib/data/bookings";
import type { Dictionary } from "@/content/en";
import type { Locale } from "@/lib/i18n";
import { kuwaitDate, kuwaitMoment } from "@/lib/rules/dates";

/** "2027-01-10T09:00" in Kuwait time, as the date and time box needs it. */
function toInputValue(moment: number): string {
  const kuwaitClock = new Date(moment + 3 * 60 * 60 * 1000).toISOString();
  return `${kuwaitDate(new Date(moment))}T${kuwaitClock.slice(11, 16)}`;
}

const buttonStyle =
  "min-h-11 rounded-full border border-cream/40 px-4 text-sm font-medium hover:bg-forest-soft disabled:opacity-40 disabled:hover:bg-transparent";

/** Lets one person try both sides of the demo. Removed in Part 2. */
export function DemoControls({ locale, t }: { locale: Locale; t: Dictionary["demoControls"] }) {
  const router = useRouter();
  const account = useAccount();
  const [open, setOpen] = useState(false);
  const [time, setTime] = useState("");
  const status = account?.idCheck?.status;

  function toggle() {
    if (!open) setTime(toInputValue(getDemoNow()));
    setOpen(!open);
  }

  function changeTime(moment: number | null) {
    setDemoNow(moment);
    setTime(toInputValue(getDemoNow()));
    // Free dates are worked out on the server, so ask for them again.
    router.refresh();
  }

  return (
    <div className="on-dark fixed bottom-4 end-4 z-10 flex max-w-[calc(100vw-2rem)] flex-col items-end gap-2">
      {open && (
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
            <button type="button" className={buttonStyle} disabled={!status || status === "approved"} onClick={() => decideId("approved")}>
              {t.approve}
            </button>
            <button type="button" className={buttonStyle} disabled={!status || status === "rejected"} onClick={() => decideId("rejected")}>
              {t.reject}
            </button>
          </div>

          <h2 className="mt-6 font-semibold text-gold">
            <label htmlFor="demo-time">{t.timeTitle}</label>
          </h2>
          <input
            id="demo-time"
            type="datetime-local"
            value={time}
            onChange={(event) => {
              const [date, clock] = event.target.value.split("T");
              if (date && clock) changeTime(kuwaitMoment(date, clock.slice(0, 5)).getTime());
            }}
            className="mt-2 h-11 w-full rounded-xl bg-cream px-3 text-forest"
          />
          <button type="button" className={`${buttonStyle} mt-3`} onClick={() => changeTime(null)}>
            {t.realTime}
          </button>

          <h2 className="mt-6 font-semibold text-gold">{t.officeTitle}</h2>
          <Link href={`/${locale}/admin`} className={`${buttonStyle} mt-3 inline-flex items-center`}>
            {t.office}
          </Link>

          <h2 className="mt-6 font-semibold text-gold">{t.resetTitle}</h2>
          <button
            type="button"
            className={`${buttonStyle} mt-3`}
            onClick={() => {
              resetDemo();
              clearBookings();
              changeTime(null);
            }}
          >
            {t.reset}
          </button>
        </section>
      )}
      <button
        type="button"
        aria-expanded={open}
        aria-controls="demo-controls"
        onClick={toggle}
        className="min-h-11 rounded-full bg-forest px-5 text-sm font-medium text-cream shadow-lg ring-2 ring-gold"
      >
        {open ? t.close : t.title}
      </button>
    </div>
  );
}

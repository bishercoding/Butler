"use client";

import { type FormEvent } from "react";
import { officeButton, officeField, officeLink, SaveMessage, useOfficeAction } from "@/components/office-form";
import type { Dictionary } from "@/content/en";
import { decideId } from "@/lib/data/office-save";
import type { OfficeId } from "@/lib/data/office-types";

export function IdChecks({ ids, t }: { ids: OfficeId[]; t: Dictionary["admin"] }) {
  const waitingFirst = [...ids].sort((a, b) => Number(b.status === "waiting") - Number(a.status === "waiting"));
  return (
    <>
      <p className="max-w-3xl leading-7 text-forest-soft">{t.ids.sample}</p>
      {ids.length === 0 && <p className="mt-6">{t.ids.none}</p>}
      <ul className="mt-6 max-w-3xl divide-y divide-forest/15 border-y border-forest/15 empty:hidden">
        {waitingFirst.map((item) => (
          <IdCheck key={item.customerId} item={item} t={t} />
        ))}
      </ul>
    </>
  );
}

function IdCheck({ item, t }: { item: OfficeId; t: Dictionary["admin"] }) {
  const { busy, result, run } = useOfficeAction();

  function reject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const reason = String(new FormData(event.currentTarget).get("reason"));
    void run(() => decideId(item.customerId, "rejected", reason));
  }

  return (
    <li className="py-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6">
        <p>
          <span className="block font-semibold wrap-anywhere">{item.name}</span>
          <span dir="ltr" className="text-sm tabular-nums text-forest-soft">
            +965 {item.phone.slice(0, 4)} {item.phone.slice(4)}
          </span>
        </p>
        <p className="text-sm font-medium text-bronze">{t.ids.status[item.status]}</p>
      </div>
      {item.reason && <p className="mt-1 text-sm">{item.reason}</p>}
      <div className="mt-3 flex flex-wrap items-end gap-x-6 gap-y-3">
        {item.status !== "approved" && (
          <button type="button" disabled={busy} onClick={() => run(() => decideId(item.customerId, "approved", ""))} className={officeButton}>
            {t.ids.approve}
          </button>
        )}
        {item.status !== "rejected" && (
          <form onSubmit={reject} className="flex flex-1 flex-wrap items-end gap-x-4 gap-y-2">
            <label className="min-w-56 flex-1 text-sm font-medium">
              {t.ids.reason}
              <input name="reason" maxLength={200} className={`${officeField} h-12`} />
            </label>
            <button disabled={busy} className={officeLink}>
              {t.ids.reject}
            </button>
          </form>
        )}
      </div>
      <SaveMessage result={result} t={t} />
    </li>
  );
}

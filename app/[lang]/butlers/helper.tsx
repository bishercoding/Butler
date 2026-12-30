"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import type { Dictionary } from "@/content/en";
import { useDraft, saveDraft } from "@/lib/data/draft";
import { understandRequest } from "@/lib/data/helper-action";
import type { Locale } from "@/lib/i18n";
import { emptyDraft } from "@/lib/rules/draft";

type Props = { locale: Locale; maxLength: number; t: Dictionary["helper"] };

/** Lets customers describe what they need. The filters below then show what was understood. */
export function BookingHelper({ locale, maxLength, t }: Props) {
  const router = useRouter();
  const draft = useDraft();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<"done" | "unclear" | "failed" | "too-many" | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const request = String(new FormData(event.currentTarget).get("request")).trim();
    if (!request) return setMessage("unclear");
    setBusy(true);
    setMessage(null);
    const result = await understandRequest(request).catch(() => ({ ok: false as const, reason: "failed" as const }));
    setBusy(false);
    if (!result.ok) return setMessage(result.reason);

    const { date, type, gender, language, taskIds, time, notes } = result.answer;
    // The booking form starts with these answers. The customer still checks them.
    saveDraft({ ...emptyDraft, address: draft?.address ?? emptyDraft.address, taskIds, time, notes });
    const query = new URLSearchParams();
    if (date) query.set("date", date);
    if (type === "week") query.set("type", type);
    if (gender) query.set("gender", gender);
    if (language) query.set("language", language);
    // The list filters by one task. The rest are ticked in the booking form.
    if (taskIds.length > 0) query.set("task", taskIds[0]);
    setMessage("done");
    router.replace(`/${locale}/butlers${query.size > 0 ? `?${query}` : ""}`, { scroll: false });
  }

  return (
    <form onSubmit={submit} className="mt-8 rounded-3xl bg-forest p-5 text-cream sm:p-6">
      <label htmlFor="request" className="font-display text-xl font-bold">
        {t.title}
      </label>
      <textarea
        id="request"
        name="request"
        rows={2}
        maxLength={maxLength}
        placeholder={t.example}
        aria-describedby="helper-note"
        className="mt-3 w-full rounded-xl bg-cream px-4 py-3 text-forest placeholder:text-forest-soft"
      />
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-3">
        <button disabled={busy} className="min-h-12 rounded-full bg-gold px-7 font-medium text-forest disabled:opacity-70">
          {busy ? t.busy : t.action}
        </button>
        <p id="helper-note" className="flex-1 basis-60 text-sm leading-6">
          {t.note}
        </p>
      </div>
      <p aria-live="polite" className="mt-3 font-medium text-gold empty:hidden">
        {message && t.messages[message]}
      </p>
    </form>
  );
}

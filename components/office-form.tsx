"use client";

import { useState } from "react";
import type { Dictionary } from "@/content/en";
import type { SaveState } from "@/lib/data/office-types";

export const officeField = "mt-1.5 w-full rounded-xl border border-forest/40 bg-white/60 px-4";
export const officeButton =
  "inline-flex min-h-12 items-center justify-center rounded-full bg-forest px-7 font-medium text-cream hover:bg-forest-soft disabled:opacity-60";
export const officeLink = "min-h-11 font-medium underline underline-offset-4 disabled:opacity-60";

/** Runs one office change at a time and remembers how the last one went. */
export function useOfficeAction() {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<SaveState>(null);
  async function run(action: () => Promise<SaveState>) {
    setBusy(true);
    setResult(null);
    const answer = await action();
    setResult(answer);
    setBusy(false);
    return answer?.ok === true;
  }
  return { busy, result, run };
}

type MessageProps = { result: SaveState; t: Dictionary["admin"]; problems?: Partial<Record<string, string>> };

export function SaveMessage({ result, t, problems = {} }: MessageProps) {
  return (
    <p aria-live="polite" className={`mt-3 font-medium empty:hidden ${result?.ok ? "" : "text-red-800"}`}>
      {result && (result.ok ? t.saved : (problems[result.reason ?? ""] ?? t.failed))}
    </p>
  );
}

"use client";

import { useActionState } from "react";
import type { Dictionary } from "@/content/en";
import { signInToOffice } from "@/lib/data/office-actions";
import type { Locale } from "@/lib/i18n";

type Props = { locale: Locale; t: Dictionary["admin"]["login"] };

const inputStyle = "mt-1.5 h-13 w-full rounded-xl border border-forest/40 bg-white/60 px-4 text-lg";

export function LoginForm({ locale, t }: Props) {
  const [state, action, pending] = useActionState(signInToOffice, null);

  return (
    <form action={action} className="mt-8 grid gap-5">
      <input type="hidden" name="locale" value={locale} />
      <label className="block font-medium">
        {t.email}
        <input
          name="email"
          type="email"
          dir="ltr"
          autoComplete="username"
          required
          defaultValue={state?.email}
          className={inputStyle}
        />
      </label>
      <label className="block font-medium">
        {t.password}
        <input name="password" type="password" dir="ltr" autoComplete="current-password" required className={inputStyle} />
      </label>
      <p role="alert" className="font-medium text-red-800 empty:hidden">
        {state && t.problems[state.problem]}
      </p>
      <button
        disabled={pending}
        className="min-h-13 rounded-full bg-forest px-7 text-lg font-medium text-cream hover:bg-forest-soft disabled:opacity-60"
      >
        {pending ? t.pending : t.action}
      </button>
    </form>
  );
}

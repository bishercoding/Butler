"use client";

import { type FormEvent, useState } from "react";
import type { Dictionary } from "@/content/en";
import { type AccountProblem, createAccount, saveDetails, signIn } from "@/lib/data/customer";
import type { Locale } from "@/lib/i18n";
import { parseKuwaitMobile, PASSWORD_MIN } from "@/lib/rules/account";

type Mode = "sign-in" | "create" | "details";
type Props = {
  locale: Locale;
  /** True when someone is signed in but has not given their name and number yet. */
  needsDetails: boolean;
  t: Dictionary["account"];
};
type Problem = AccountProblem | "missing" | "phone" | "password" | "adult";

const inputStyle = "mt-1.5 h-13 w-full rounded-xl border border-forest/40 bg-white/60 px-4 text-lg";

export function SignIn({ locale, needsDetails, t }: Props) {
  const [chosen, setChosen] = useState<Mode>("create");
  const [problem, setProblem] = useState<Problem | null>(null);
  const [busy, setBusy] = useState(false);
  const mode: Mode = needsDetails ? "details" : chosen;
  const text = t.forms;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "").trim();
    const email = value("email");
    // Spaces can be part of a password, so it is not trimmed.
    const password = String(form.get("password") ?? "");
    const phone = parseKuwaitMobile(value("phone"));

    if (mode !== "details" && (!email || !password)) return setProblem("missing");
    if (mode !== "sign-in") {
      if (!value("name")) return setProblem("missing");
      if (!phone) return setProblem("phone");
      if (mode === "create" && password.length < PASSWORD_MIN) return setProblem("password");
      if (!form.get("adult")) return setProblem("adult");
    }

    setBusy(true);
    setProblem(null);
    const person = { name: value("name"), phone: phone ?? "" };
    const answer =
      mode === "sign-in"
        ? await signIn(email, password)
        : mode === "create"
          ? await createAccount(email, password, person, locale)
          : await saveDetails(person, locale);
    setProblem(answer);
    setBusy(false);
  }

  function choose(next: Mode) {
    setChosen(next);
    setProblem(null);
  }

  return (
    <>
      {mode !== "details" && (
        <div className="grid grid-cols-2 gap-2 rounded-full bg-sand p-1.5">
          {(["create", "sign-in"] as const).map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={mode === item}
              onClick={() => choose(item)}
              className="min-h-11 rounded-full px-4 font-medium aria-pressed:bg-forest aria-pressed:text-cream"
            >
              {text[item].tab}
            </button>
          ))}
        </div>
      )}
      <form key={mode} onSubmit={submit} noValidate className="mt-6 grid gap-5">
        <p className="leading-7 text-forest-soft">{text[mode].text}</p>
        {mode === "create" && (
          <p className="rounded-xl border border-bronze/50 bg-gold/20 px-4 py-3 text-sm leading-6">{text.demo}</p>
        )}
        {mode !== "sign-in" && (
          <>
            <label className="block font-medium">
              {text.name}
              <input name="name" maxLength={60} autoComplete="off" className={inputStyle} />
            </label>
            <div>
              <label htmlFor="phone" className="font-medium">
                {text.phone}
              </label>
              <div dir="ltr" className="flex items-center gap-3">
                <span className="mt-1.5 text-lg tabular-nums">+965</span>
                <input id="phone" name="phone" type="tel" autoComplete="off" placeholder="5000 1234" className={inputStyle} />
              </div>
            </div>
          </>
        )}
        {mode !== "details" && (
          <>
            <label className="block font-medium">
              {text.email}
              <input name="email" type="email" dir="ltr" maxLength={254} autoComplete="username" className={inputStyle} />
            </label>
            <label className="block font-medium">
              {text.password}
              <input
                name="password"
                type="password"
                dir="ltr"
                maxLength={72}
                autoComplete={mode === "create" ? "new-password" : "current-password"}
                className={inputStyle}
              />
              {mode === "create" && <span className="mt-1.5 block text-sm font-normal text-forest-soft">{text.passwordHint}</span>}
            </label>
          </>
        )}
        {mode !== "sign-in" && (
          <label className="flex min-h-11 items-center gap-3">
            <input type="checkbox" name="adult" className="size-5 shrink-0 accent-forest" />
            {text.adult}
          </label>
        )}
        <p role="alert" className="font-medium text-red-800 empty:hidden">
          {problem && text.problems[problem]}
        </p>
        <button
          disabled={busy}
          className="min-h-13 rounded-full bg-forest px-7 text-lg font-medium text-cream hover:bg-forest-soft disabled:opacity-60"
        >
          {busy ? text.busy : text[mode].action}
        </button>
      </form>
    </>
  );
}

"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { type FormEvent, type ReactNode, useState } from "react";
import type { Dictionary } from "@/content/en";
import { sendSampleId, signOut, signUp, useCustomer } from "@/lib/data/customer";
import type { Account } from "@/lib/data/types";
import type { Locale } from "@/lib/i18n";
import {
  checkCode,
  CODE_LENGTH,
  type CodeResult,
  parseKuwaitMobile,
  type SentCode,
} from "@/lib/rules/account";

type Text = Dictionary["account"];

const inputStyle =
  "h-13 w-full rounded-xl border border-forest/40 bg-white/60 px-4 text-lg aria-invalid:border-2 aria-invalid:border-red-800";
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
  if (!customer.account.customer) return <SignUp locale={locale} t={t} />;
  return <Profile account={customer.account} locale={locale} t={t} bookingHref={bookingHref} />;
}

function newCode(): string {
  const [random] = crypto.getRandomValues(new Uint32Array(1));
  return String(random % 10 ** CODE_LENGTH).padStart(CODE_LENGTH, "0");
}

function SignUp({ locale, t }: { locale: Locale; t: Text }) {
  const [step, setStep] = useState<"phone" | "code" | "details">("phone");
  const [phone, setPhone] = useState("");
  const [sent, setSent] = useState<SentCode | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function sendCode() {
    setSent({ code: newCode(), sentAt: Date.now(), wrongTries: 0 });
    setError(null);
  }

  function submitPhone(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = parseKuwaitMobile(String(new FormData(event.currentTarget).get("phone")));
    if (!parsed) return setError(t.phone.wrong);
    setPhone(parsed);
    sendCode();
    setStep("code");
  }

  function submitCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!sent) return;
    const typed = String(new FormData(event.currentTarget).get("code"));
    const result: CodeResult = checkCode(sent, typed, Date.now());
    if (result !== "ok") {
      if (result !== "expired") setSent({ ...sent, wrongTries: sent.wrongTries + 1 });
      return setError({ wrong: t.code.wrong, expired: t.code.expired, "too-many-tries": t.code.tooMany }[result]);
    }
    setError(null);
    setStep("details");
  }

  async function submitDetails(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name")).trim();
    if (!name) return setError(t.details.nameMissing);
    if (!data.get("adult")) return setError(t.details.adultMissing);
    setSaving(true);
    if (!(await signUp({ name, phone }, locale))) {
      setSaving(false);
      setError(t.details.failed);
    }
  }

  if (step === "phone") {
    return (
      <form onSubmit={submitPhone} noValidate>
        <p className="text-lg leading-8 text-forest-soft">{t.phone.text}</p>
        <DemoNote>{t.phone.demo}</DemoNote>
        <label className="mt-6 block font-medium" htmlFor="phone">
          {t.phone.label}
        </label>
        <div dir="ltr" className="mt-2 flex items-center gap-3">
          <span className="text-lg tabular-nums">+965</span>
          <input
            key="phone"
            id="phone"
            name="phone"
            type="tel"
            autoComplete="off"
            defaultValue={phone}
            placeholder="5000 1234"
            aria-invalid={error !== null}
            aria-describedby="account-error"
            className={inputStyle}
          />
        </div>
        <ErrorText>{error}</ErrorText>
        <button className={`${mainButton} mt-6`}>{t.phone.action}</button>
      </form>
    );
  }

  if (step === "code") {
    return (
      <form onSubmit={submitCode} noValidate>
        <p className="text-lg leading-8 text-forest-soft">
          {t.code.text}{" "}
          <span dir="ltr" className="font-medium tabular-nums text-forest">
            +965 {phone.slice(0, 4)} {phone.slice(4)}
          </span>
        </p>
        <DemoNote>
          {t.code.demo}{" "}
          <strong dir="ltr" className="text-lg tabular-nums tracking-widest">
            {sent?.code}
          </strong>
        </DemoNote>
        <label className="mt-6 block font-medium" htmlFor="code">
          {t.code.label}
        </label>
        <input
          key="code"
          id="code"
          name="code"
          dir="ltr"
          inputMode="numeric"
          autoComplete="off"
          autoFocus
          maxLength={CODE_LENGTH}
          aria-invalid={error !== null}
          aria-describedby="account-error"
          className={`${inputStyle} mt-2 tabular-nums tracking-[0.4em]`}
        />
        <ErrorText>{error}</ErrorText>
        <button className={`${mainButton} mt-6`}>{t.code.action}</button>
        <div className="mt-3 flex gap-6">
          <button type="button" onClick={sendCode} className={linkButton}>
            {t.code.again}
          </button>
          <button
            type="button"
            onClick={() => {
              setStep("phone");
              setError(null);
            }}
            className={linkButton}
          >
            {t.code.change}
          </button>
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={submitDetails} noValidate>
      <p className="text-lg leading-8 text-forest-soft">{t.details.text}</p>
      <label className="mt-6 block font-medium" htmlFor="name">
        {t.details.name}
      </label>
      <input
        key="name"
        id="name"
        name="name"
        autoComplete="off"
        autoFocus
        maxLength={60}
        aria-describedby="account-error"
        className={`${inputStyle} mt-2`}
      />
      <label className="mt-5 flex min-h-11 items-center gap-3">
        <input type="checkbox" name="adult" className="size-5 shrink-0 accent-forest" />
        {t.details.adult}
      </label>
      <ErrorText>{error}</ErrorText>
      <button disabled={saving} className={`${mainButton} mt-6 disabled:opacity-60`}>
        {t.details.action}
      </button>
    </form>
  );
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
      <p className="mt-2 text-sm leading-6 text-forest-soft">{t.signOutNote}</p>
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

function ErrorText({ children }: { children: string | null }) {
  return (
    <p id="account-error" role="alert" className="mt-2 font-medium text-red-800 empty:hidden">
      {children}
    </p>
  );
}

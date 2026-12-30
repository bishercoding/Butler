"use server";

import { redirect } from "next/navigation";
import { hasLocale } from "../i18n";
import { createOfficeClient, getStaff } from "./office";

export type LoginProblem = "missing" | "wrong" | "not-staff" | "try-later";
export type LoginState = { problem: LoginProblem; email: string } | null;

function localeFrom(form: FormData) {
  const value = String(form.get("locale"));
  return hasLocale(value) ? value : "en";
}

export async function signInToOffice(_previous: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get("email") ?? "").trim().slice(0, 254);
  const password = String(form.get("password") ?? "");
  if (!email || !password) return { problem: "missing", email };

  const client = await createOfficeClient();
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error || !data.user) {
    // Do not say whether the email or the password was wrong.
    const isWrong = error?.code === "invalid_credentials" || error?.code === "email_not_confirmed";
    return { problem: isWrong ? "wrong" : "try-later", email };
  }

  const { data: staff } = await client.from("staff").select("user_id").eq("user_id", data.user.id).maybeSingle();
  if (!staff) {
    await client.auth.signOut({ scope: "local" });
    return { problem: "not-staff", email };
  }
  redirect(`/${localeFrom(form)}/admin`);
}

export async function signOutOfOffice(form: FormData) {
  if (await getStaff()) {
    const client = await createOfficeClient();
    await client.auth.signOut({ scope: "local" });
  }
  redirect(`/${localeFrom(form)}/admin/login`);
}

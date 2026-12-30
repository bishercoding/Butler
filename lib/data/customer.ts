"use client";

// The customer's account and bookings. Every change goes through a function in
// the database, which checks the rules again. See supabase/migrations.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { useEffect, useSyncExternalStore } from "react";
import type { Locale } from "../i18n";
import type { Database, Json } from "./database.types";
import { clearDraft } from "./draft";
import { supabaseSettings } from "./office-session";
import type { Account, Address, Booking, BookingDay, BookingType, Customer, Hold, IsoDate, TaskId } from "./types";

type State = { signedIn: boolean; account: Account; hold: Hold | null; bookings: Booking[]; failed: boolean };

const signedOut: State = {
  signedIn: false,
  account: { customer: null, idCheck: null }, hold: null, bookings: [], failed: false };

let client: SupabaseClient<Database> | undefined;
function database() {
  const { url, key } = supabaseSettings();
  return (client ??= createClient<Database>(url, key, { auth: { storageKey: "butler-customer" } }));
}

let state: State | undefined;
let loading: Promise<void> | undefined;
const listeners = new Set<() => void>();

function setState(next: State) {
  state = next;
  listeners.forEach((listener) => listener());
}

async function load() {
  const { data } = await database().auth.getSession();
  if (!data.session) return setState(signedOut);

  const [account, mine] = await Promise.all([database().rpc("my_account"), database().rpc("my_bookings")]);
  if (account.error || mine.error) return setState({ ...(state ?? signedOut), failed: true });

  const person = account.data as { name: string; phone: string; idStatus: "waiting" | "approved" | "rejected" | null; idReason: string | null } | null;
  const { hold, bookings } = mine.data as unknown as Pick<State, "hold" | "bookings">;
  setState({
    signedIn: true,
    account: {
      customer: person && { name: person.name, phone: person.phone },
      idCheck: person?.idStatus ? { status: person.idStatus, reason: person.idReason } : null,
    },
    hold,
    bookings,
    failed: false,
  });
}

/** Asks the database again. Calls at the same time share one answer. */
export function refreshCustomer(): Promise<void> {
  return (loading ??= load().finally(() => {
    loading = undefined;
  }));
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The customer, or undefined while the page starts. It updates when the page is opened again. */
export function useCustomer(): State | undefined {
  useEffect(() => {
    void refreshCustomer();
    const onShow = () => {
      if (document.visibilityState === "visible") void refreshCustomer();
    };
    document.addEventListener("visibilitychange", onShow);
    return () => document.removeEventListener("visibilitychange", onShow);
  }, []);
  return useSyncExternalStore<State | undefined>(subscribe, () => state, () => undefined);
}

function everySecond(listener: () => void) {
  const timer = setInterval(listener, 1000);
  return () => clearInterval(timer);
}

/** The time in whole seconds. It updates by itself. */
export function useNow(): number | undefined {
  return useSyncExternalStore<number | undefined>(
    everySecond,
    () => Math.floor(Date.now() / 1000) * 1000,
    () => undefined,
  );
}

type Answer = { ok: boolean; reason?: string; number?: string; late?: boolean };

/** Reads the answer of a database function, then loads the new state. */
async function finish(call: PromiseLike<{ data: Json | null; error: { message: string } | null }>): Promise<Answer> {
  const { data, error } = await call;
  await refreshCustomer();
  return error || !data ? { ok: false, reason: "failed" } : (data as unknown as Answer);
}

export type AccountProblem = "wrong" | "email-used" | "email" | "weak" | "try-later";

/** Saves the name and phone of the person who is signed in. Returns a problem, or null. */
export async function saveDetails(customer: Customer, locale: Locale): Promise<AccountProblem | null> {
  const { error } = await database().rpc("save_customer", {
    p_name: customer.name,
    p_phone: customer.phone,
    p_language: locale,
  });
  await refreshCustomer();
  return error ? "try-later" : null;
}

export async function createAccount(
  email: string,
  password: string,
  customer: Customer,
  locale: Locale,
): Promise<AccountProblem | null> {
  const { data, error } = await database().auth.signUp({ email, password });
  if (error || !data.session) {
    if (error?.code === "user_already_exists" || error?.code === "email_exists") return "email-used";
    if (error?.code === "weak_password") return "weak";
    return error?.code === "email_address_invalid" || error?.code === "validation_failed" ? "email" : "try-later";
  }
  return saveDetails(customer, locale);
}

export async function signIn(email: string, password: string): Promise<AccountProblem | null> {
  const { error } = await database().auth.signInWithPassword({ email, password });
  // Do not say whether the email or the password was wrong.
  if (error) return error.code === "invalid_credentials" ? "wrong" : "try-later";
  await refreshCustomer();
  return null;
}

export async function signOut() {
  await database().auth.signOut({ scope: "local" });
  // Do not show one person's address to the next person.
  clearDraft();
  setState(signedOut);
}

export async function sendSampleId() {
  await database().rpc("send_sample_id");
  await refreshCustomer();
}

/** Demo controls: approves or rejects the visitor's own sample ID. */
export async function decideOwnId(status: "approved" | "rejected") {
  await database().rpc("demo_decide_id", { p_status: status });
  await refreshCustomer();
}

export async function getBusyDays(): Promise<BookingDay[] | null> {
  const { data, error } = await database().rpc("busy_days");
  if (error) return null;
  return data.map((day) => ({ butlerId: day.butler_id, date: day.date, kind: day.kind === "rest" ? "rest" : "work" }));
}

export type Dates = { butlerId: string; type: BookingType; start: IsoDate };

export function holdDates({ butlerId, type, start }: Dates, time: string): Promise<Answer> {
  return finish(database().rpc("hold_dates", { p_butler: butlerId, p_type: type, p_start: start, p_time: time }));
}

export async function letGoOfDates() {
  if (!state?.hold) return;
  await database().rpc("release_hold");
  await refreshCustomer();
}

type Details = { time: string; taskIds: TaskId[]; notes: string; address: Address };

export function confirmBooking(holdId: string, { time, taskIds, notes, address }: Details): Promise<Answer> {
  return finish(
    database().rpc("confirm_booking", { p_id: holdId, p_time: time, p_tasks: taskIds, p_notes: notes, p_address: address }),
  );
}

export const cancelBooking = (id: string) => finish(database().rpc("cancel_booking", { p_id: id }));

export async function getReplacements(id: string): Promise<string[]> {
  return (await database().rpc("replacements", { p_id: id })).data ?? [];
}

export type AbsenceChoice = { choice: "replacement"; butlerId: string } | { choice: "new-dates"; start: IsoDate } | { choice: "cancel" };

export function chooseAfterAbsence(id: string, answer: AbsenceChoice): Promise<Answer> {
  return finish(
    database().rpc("choose_after_absence", {
      p_id: id,
      p_choice: answer.choice,
      // The database accepts empty values here, but the generated types do not say so.
      p_butler: (answer.choice === "replacement" ? answer.butlerId : null) as string,
      p_start: (answer.choice === "new-dates" ? answer.start : null) as string,
    }),
  );
}

export const addReview = (id: string, stars: number, comment: string) =>
  finish(database().rpc("add_review", { p_id: id, p_stars: stars, p_comment: comment }));

/** Demo only: moves the visitor's own booking to the past. */
export const finishBooking = (id: string) => finish(database().rpc("demo_finish_booking", { p_id: id }));

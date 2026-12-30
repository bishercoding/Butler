"use client";

// The demo account. It stays in this browser and is never sent anywhere.
// In Part 2, these functions talk to Supabase.
import { useSyncExternalStore } from "react";
import type { Account, Customer, IdStatus } from "./types";
import { CLOCK_COOKIE, parseClockOffset } from "./demo-clock";

const KEY = "butler-demo-account-v1";
const empty: Account = { customer: null, signedIn: false, idCheck: null };
const listeners = new Set<() => void>();

let cachedText: string | null = null;
let cachedAccount: Account = empty;
// Used when the browser does not allow storage, such as in some private windows.
let memoryText: string | null = null;

function readText(): string | null {
  try {
    return localStorage.getItem(KEY) ?? memoryText;
  } catch {
    return memoryText;
  }
}

function parse(text: string | null): Account {
  if (!text) return empty;
  try {
    const { customer, signedIn, idCheck } = JSON.parse(text);
    const hasCustomer = typeof customer?.name === "string" && typeof customer?.phone === "string";
    if (!hasCustomer) return empty;
    const hasCheck = ["waiting", "approved", "rejected"].includes(idCheck?.status);
    return { customer, signedIn: signedIn === true, idCheck: hasCheck ? idCheck : null };
  } catch {
    return empty;
  }
}

function getAccount(): Account {
  const text = readText();
  if (text !== cachedText) {
    cachedText = text;
    cachedAccount = parse(text);
  }
  return cachedAccount;
}

function save(account: Account | null) {
  memoryText = account && JSON.stringify(account);
  try {
    if (memoryText) localStorage.setItem(KEY, memoryText);
    else localStorage.removeItem(KEY);
  } catch {
    // Storage is not allowed. The account lasts until the page is closed.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** The account, or undefined for a moment while the page starts. */
export function useAccount(): Account | undefined {
  return useSyncExternalStore<Account | undefined>(subscribe, getAccount, () => undefined);
}

/** Signs in if this browser knows the number. Returns false for a new number. */
export function signIn(phone: string): boolean {
  const account = getAccount();
  if (account.customer?.phone !== phone) return false;
  save({ ...account, signedIn: true });
  return true;
}

export function signUp(customer: Customer) {
  save({ customer, signedIn: true, idCheck: null });
}

export function signOut() {
  save({ ...getAccount(), signedIn: false });
}

export function sendSampleId() {
  save({ ...getAccount(), idCheck: { status: "waiting" } });
}

/** Demo controls: what the office would do. */
export function decideId(status: Exclude<IdStatus, "waiting">) {
  save({ ...getAccount(), idCheck: { status } });
}

export function getDemoNow(): number {
  const cookie = document.cookie.split("; ").find((item) => item.startsWith(`${CLOCK_COOKIE}=`));
  return Date.now() + parseClockOffset(cookie?.split("=")[1]);
}

/** Moves the demo to another moment. Null goes back to the real time. */
export function setDemoNow(moment: number | null) {
  const offset = moment === null ? 0 : Math.round(moment - Date.now());
  document.cookie = `${CLOCK_COOKIE}=${offset}; path=/; samesite=lax; max-age=${moment === null ? 0 : 604800}`;
}

export function resetDemo() {
  setDemoNow(null);
  save(null);
}

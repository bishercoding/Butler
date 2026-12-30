"use client";

// Demo holds and bookings. They are saved in this browser, so another phone or
// computer does not see them. In Part 2, the database does this work.
import { useSyncExternalStore } from "react";
import type { BookingRequest, Calendar } from "../rules/booking";
import { kuwaitDate } from "../rules/dates";
import { type BookingDetails, confirmHold, noBookings, placeHold, releaseHolds } from "../rules/hold";
import { type OvertimeEntry, type OvertimeProblem, recordOvertime } from "../rules/office";
import { getDemoNow } from "./account";
import { createBrowserStore } from "./browser-store";
import { DAYS_COOKIE, encodeDays } from "./demo-days";
import type { BookingState, Settings } from "./types";

const store = createBrowserStore<BookingState>("butler-demo-bookings-v1", noBookings, (value) => {
  const { holds, bookings, overtime } = (value ?? {}) as Partial<BookingState>;
  const list = <T>(items: T[] | undefined): T[] => (Array.isArray(items) ? items : []);
  return { holds: list(holds), bookings: list(bookings), overtime: list(overtime) };
});

function save(state: BookingState) {
  store.set(state);
  const days = encodeDays(state, kuwaitDate(new Date()));
  document.cookie = `${DAYS_COOKIE}=${days}; path=/; samesite=lax; max-age=${days ? 31_536_000 : 0}`;
}

/** Lets only one tab change the bookings at a time. */
async function oneAtATime<T>(work: () => T): Promise<T> {
  return navigator.locks ? navigator.locks.request("butler-demo-bookings", work) : work();
}

/** All holds and bookings, or undefined for a moment while the page starts. */
export function useBookings(): BookingState | undefined {
  return useSyncExternalStore<BookingState | undefined>(store.subscribe, store.get, () => undefined);
}

const HOLDER_KEY = "butler-demo-tab";
let holder: string | undefined;

/** Each tab counts as a different person, so one visitor can try both sides. */
function getHolder(): string {
  if (holder) return holder;
  try {
    holder = sessionStorage.getItem(HOLDER_KEY) ?? undefined;
    if (!holder) {
      holder = crypto.randomUUID();
      sessionStorage.setItem(HOLDER_KEY, holder);
    }
  } catch {
    holder = crypto.randomUUID();
  }
  return holder;
}

const never = () => () => {};

export function useHolder(): string | undefined {
  return useSyncExternalStore<string | undefined>(never, getHolder, () => undefined);
}

function everySecond(listener: () => void) {
  const timer = setInterval(listener, 1000);
  return () => clearInterval(timer);
}

/** The demo time in whole seconds. It updates by itself. */
export function useDemoNow(): number | undefined {
  return useSyncExternalStore<number | undefined>(
    everySecond,
    () => Math.floor(getDemoNow() / 1000) * 1000,
    () => undefined,
  );
}

type Office = { calendar: Calendar; settings: Settings };

export function holdDates(request: BookingRequest, office: Office): Promise<boolean> {
  return oneAtATime(() => {
    const next = placeHold(store.get(), request, { ...office, holder: getHolder(), now: getDemoNow() });
    if (next && next !== store.get()) save(next);
    return next !== null;
  });
}

export function letGoOfDates() {
  save(releaseHolds(store.get(), getHolder()));
}

/** Makes the booking and returns its number, or null if the dates are gone. */
export function confirmBooking(details: Omit<BookingDetails, "number">, office: Office): Promise<string | null> {
  return oneAtATime(() => {
    const state = store.get();
    let number: string;
    do {
      const [random] = crypto.getRandomValues(new Uint32Array(1));
      number = `BTL-${String(random % 1_000_000).padStart(6, "0")}`;
    } while (state.bookings.some((booking) => booking.number === number));

    const next = confirmHold(state, { ...details, number }, { ...office, holder: getHolder(), now: getDemoNow() });
    if (!next) return null;
    save(next);
    return number;
  });
}

/** Office: adds, changes or removes (0 hours) the extra hours of a work day. */
export function saveOvertime(entry: OvertimeEntry, settings: Settings): Promise<OvertimeProblem | null> {
  return oneAtATime(() => {
    const result = recordOvertime(store.get(), entry, settings, getDemoNow());
    if (!result.ok) return result.reason;
    save(result.state);
    return null;
  });
}

export function clearBookings() {
  save(noBookings);
}

"use client";

// The answers in the booking form. They stay in this browser.
import { useSyncExternalStore } from "react";
import { emptyDraft, governorates } from "../rules/draft";
import { taskIds } from "../rules/search";
import { createBrowserStore } from "./browser-store";
import type { Address, BookingDraft } from "./types";

const store = createBrowserStore<BookingDraft>("butler-demo-draft-v1", emptyDraft, (value) => {
  const saved = (value ?? {}) as Partial<Record<keyof BookingDraft, unknown>>;
  const savedAddress = (saved.address ?? {}) as Partial<Record<keyof Address, unknown>>;
  const text = (item: unknown) => (typeof item === "string" ? item : "");
  const savedTasks = Array.isArray(saved.taskIds) ? saved.taskIds : [];

  return {
    bookingKey: text(saved.bookingKey),
    time: text(saved.time),
    taskIds: taskIds.filter((id) => savedTasks.includes(id)),
    notes: text(saved.notes),
    address: {
      governorate: governorates.find((id) => id === savedAddress.governorate) ?? "",
      area: text(savedAddress.area),
      block: text(savedAddress.block),
      street: text(savedAddress.street),
      building: text(savedAddress.building),
      directions: text(savedAddress.directions),
    },
    adultAtHome: saved.adultAtHome === true,
    noBannedTasks: saved.noBannedTasks === true,
  };
});

/** The saved answers, or undefined for a moment while the page starts. */
export function useDraft(): BookingDraft | undefined {
  return useSyncExternalStore<BookingDraft | undefined>(store.subscribe, store.get, () => undefined);
}

export const saveDraft = (draft: BookingDraft) => store.set(draft);
export const clearDraft = () => store.set(null);

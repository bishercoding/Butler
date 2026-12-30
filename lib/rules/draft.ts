import type { Address, BookingDraft, Governorate, TaskId } from "../data/types.ts";

export const governorates: Governorate[] = ["capital", "hawalli", "farwaniya", "ahmadi", "jahra", "mubarak"];
export const NOTES_MAX = 500;
export const DRAFT_STEPS = ["when", "tasks", "address", "rules"] as const;
export type DraftStep = (typeof DRAFT_STEPS)[number];

/** What this butler and these dates allow. */
export type DraftOptions = { bookingKey: string; times: string[]; taskIds: TaskId[] };

export const emptyDraft: BookingDraft = {
  bookingKey: "",
  time: "",
  taskIds: [],
  notes: "",
  address: { governorate: "", area: "", block: "", street: "", building: "", directions: "" },
  adultAtHome: false,
  noBannedTasks: false,
};

/**
 * Fits saved answers to the chosen butler and dates. Tasks this butler does not
 * do are removed, and the rules must be accepted again for every booking.
 */
export function fitDraft(saved: BookingDraft, { bookingKey, times, taskIds }: DraftOptions): BookingDraft {
  const sameBooking = saved.bookingKey === bookingKey;
  return {
    ...saved,
    bookingKey,
    time: times.includes(saved.time) ? saved.time : "",
    taskIds: saved.taskIds.filter((id) => taskIds.includes(id)),
    adultAtHome: sameBooking && saved.adultAtHome,
    noBannedTasks: sameBooking && saved.noBannedTasks,
  };
}

export type DraftField =
  | "time"
  | "tasks"
  | Exclude<keyof Address, "directions">
  | "adultAtHome"
  | "noBannedTasks";

/** The fields in a step that still need an answer. */
export function missingFields(draft: BookingDraft, step: DraftStep): DraftField[] {
  switch (step) {
    case "when":
      return draft.time ? [] : ["time"];
    case "tasks":
      // A note is enough, for people who need something that is not on the list.
      return draft.taskIds.length > 0 || draft.notes.trim() ? [] : ["tasks"];
    case "address":
      return (["governorate", "area", "block", "street", "building"] as const).filter(
        (field) => !draft.address[field].trim(),
      );
    case "rules":
      return (["adultAtHome", "noBannedTasks"] as const).filter((field) => !draft[field]);
  }
}

/** The step to show: never past a step with missing answers. The last value means "finished". */
export function openStep(draft: BookingDraft, wanted: number): number {
  const firstMissing = DRAFT_STEPS.findIndex((step) => missingFields(draft, step).length > 0);
  const furthest = firstMissing === -1 ? DRAFT_STEPS.length : firstMissing;
  return Number.isInteger(wanted) ? Math.min(Math.max(wanted, 0), furthest) : 0;
}

/** Where to start when the form opens: the first missing answer, but never past the rules. */
export function firstOpenStep(draft: BookingDraft): number {
  return Math.min(openStep(draft, DRAFT_STEPS.length), DRAFT_STEPS.length - 1);
}

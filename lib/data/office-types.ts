import type { Booking, IdStatus, LanguageCode, TaskId } from "./types";

export type OfficeButler = {
  id: string;
  nameEn: string;
  nameAr: string;
  bioEn: string;
  bioAr: string;
  gender: "man" | "woman";
  languages: LanguageCode[];
  years: number;
  photo: string | null;
  phone: string | null;
  active: boolean;
  plate: string | null;
  insuranceEndsOn: string | null;
  taskIds: TaskId[];
  daysOff: { date: string; reason: string | null }[];
};

export type OfficeId = {
  customerId: string;
  name: string;
  phone: string;
  status: IdStatus;
  reason: string | null;
};

export type OfficeReview = {
  id: string;
  butlerId: string;
  author: string;
  stars: number;
  comment: string;
  hidden: boolean;
};

export type OfficePeople = { butlers: OfficeButler[]; ids: OfficeId[]; reviews: OfficeReview[] };
export type OfficeData = { bookings: Booking[]; people: OfficePeople };

/** What an office form shows after saving. */
export type SaveState = { ok: boolean; reason?: string } | null;

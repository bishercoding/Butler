export type Localized = { en: string; ar: string };

/** A calendar day in Kuwait, written as YYYY-MM-DD. */
export type IsoDate = string;

export type TaskId = "driving" | "shopping" | "delivery" | "home" | "events" | "office";
export type Task = { id: TaskId; name: Localized };

export type LanguageCode = "ar" | "en" | "hi" | "ur" | "tl" | "fr";

export type Butler = {
  id: string;
  name: Localized;
  bio: Localized;
  gender: "man" | "woman";
  languages: LanguageCode[];
  taskIds: TaskId[];
  yearsOfExperience: number;
  /** Null until there is a real photo. */
  photo: string | null;
};

export type Review = {
  id: string;
  butlerId: string;
  author: Localized;
  stars: 1 | 2 | 3 | 4 | 5;
  comment: Localized;
};

export type Rating = { average: number; count: number };

export type BookingType = "day" | "week";

/** One day in a butler's calendar that a booking uses. */
export type BookingDay = { butlerId: string; date: IsoDate; kind: "work" | "rest" };

export type BlockedDate = { butlerId: string; date: IsoDate };

/** Prices are in fils: 1 KWD = 1,000 fils. */
export type Settings = {
  dayPriceFils: number;
  weekPriceFils: number;
  overtimeHourFils: number;
  /** True while the owner has not chosen real prices. */
  pricesAreSamples: boolean;
  startTimes: string[];
  maxDaysAhead: number;
  minHoursBeforeStart: number;
  freeCancelHours: number;
};

export type Customer = { name: string; /** 8 digits, without +965. */ phone: string };

export type IdStatus = "waiting" | "approved" | "rejected";
export type IdCheck = { status: IdStatus };

export type Account = { customer: Customer | null; signedIn: boolean; idCheck: IdCheck | null };

export type Governorate = "capital" | "hawalli" | "farwaniya" | "ahmadi" | "jahra" | "mubarak";

export type Address = {
  governorate: Governorate | "";
  area: string;
  block: string;
  street: string;
  building: string;
  directions: string;
};

/** The answers in the booking form, before a booking exists. */
export type BookingDraft = {
  /** The butler and dates these answers belong to. */
  bookingKey: string;
  time: string;
  taskIds: TaskId[];
  notes: string;
  address: Address;
  adultAtHome: boolean;
  noBannedTasks: boolean;
};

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
  /** The WhatsApp number of the work phone, 8 digits. Null until there is one. */
  companyPhone: string | null;
};

export type Review = {
  id: string;
  butlerId: string;
  author: Localized;
  /** 1 to 5. */
  stars: number;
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
  holdMinutes: number;
  /** The office number for emergencies, 8 digits. Null until there is one. */
  officePhone: string | null;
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

/** Dates kept for one customer while they check the summary. */
export type Hold = {
  butlerId: string;
  type: BookingType;
  start: IsoDate;
  /** The browser tab in the demo. In Part 2, the customer. */
  holder: string;
  heldAt: number;
  endsAt: number;
};

export type Booking = {
  /** Shown to the customer, such as "BTL-204518". */
  number: string;
  customerName: string;
  customerPhone: string;
  butlerId: string;
  type: BookingType;
  start: IsoDate;
  time: string;
  taskIds: TaskId[];
  notes: string;
  address: Address;
  status: "confirmed";
  payment: "not-collected";
  /** The price and cancelling rule stay as they were when the booking was made. */
  priceFils: number;
  freeCancelHours: number;
  bookedAt: number;
};

/** Extra hours the office adds after a work day. One entry per booking and day. */
export type Overtime = {
  bookingNumber: string;
  date: IsoDate;
  hours: number;
  /** The price for all these hours, as it was when they were added. */
  priceFils: number;
};

export type BookingState = { holds: Hold[]; bookings: Booking[]; overtime: Overtime[] };

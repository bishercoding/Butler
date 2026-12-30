import type { Review } from "../data/types.ts";

// Invented for the demo. Noura has no reviews, to show a new butler's page.
export const sampleReviews: Review[] = [
  { id: "r1", butlerId: "yousef", author: { en: "Fatma", ar: "فاطمة" }, stars: 5, comment: { en: "Finished five errands before lunch.", ar: "أنجز خمسة مشاوير قبل الظهر." } },
  { id: "r2", butlerId: "yousef", author: { en: "Ali", ar: "علي" }, stars: 4, comment: { en: "Safe driver and very polite.", ar: "قيادته آمنة وتعامله راقٍ." } },
  { id: "r3", butlerId: "mariam", author: { en: "Sara", ar: "سارة" }, stars: 5, comment: { en: "The house was ready an hour before our guests came.", ar: "كان البيت جاهزاً قبل وصول الضيوف بساعة." } },
  { id: "r4", butlerId: "daniel", author: { en: "Omar", ar: "عمر" }, stars: 5, comment: { en: "He served the whole dinner with no stress.", ar: "تولى الضيافة في العشاء كله بكل سهولة." } },
  { id: "r5", butlerId: "daniel", author: { en: "Huda", ar: "هدى" }, stars: 5, comment: { en: "We booked him for a second week.", ar: "حجزناه لأسبوع ثانٍ." } },
  { id: "r6", butlerId: "priya", author: { en: "Lulwa", ar: "لولوة" }, stars: 4, comment: { en: "My kitchen is finally organised.", ar: "أخيراً أصبح مطبخي مرتباً." } },
  { id: "r7", butlerId: "imran", author: { en: "Bader", ar: "بدر" }, stars: 5, comment: { en: "Arrived early and kept me updated.", ar: "وصل مبكراً وأبقاني على اطلاع." } },
  { id: "r8", butlerId: "grace", author: { en: "Dana", ar: "دانة" }, stars: 4, comment: { en: "Found everything on a difficult list.", ar: "وجدت كل ما في قائمة صعبة." } },
  { id: "r9", butlerId: "khaled", author: { en: "Nasser", ar: "ناصر" }, stars: 5, comment: { en: "Saved me a whole morning of waiting.", ar: "وفر عليّ صباحاً كاملاً من الانتظار." } },
];

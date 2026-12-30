import type { Task } from "../data/types.ts";

export const sampleTasks: Task[] = [
  { id: "driving", name: { en: "Driving", ar: "القيادة" } },
  { id: "shopping", name: { en: "Shopping", ar: "التسوق" } },
  { id: "delivery", name: { en: "Pick-up and delivery", ar: "الاستلام والتوصيل" } },
  { id: "home", name: { en: "Home help", ar: "المساعدة المنزلية" } },
  { id: "events", name: { en: "Guests and events", ar: "الضيوف والمناسبات" } },
  { id: "office", name: { en: "Office errands", ar: "المعاملات" } },
  { id: "queue", name: { en: "Waiting in line", ar: "الانتظار في الدور" } },
];

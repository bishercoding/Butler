import type { Butler } from "../data/types.ts";

// These people are invented for the demo.
export const sampleButlers: Butler[] = [
  {
    id: "yousef",
    name: { en: "Yousef", ar: "يوسف" },
    bio: {
      en: "Knows Kuwait's roads well and plans the day so you wait less.",
      ar: "يعرف طرق الكويت جيداً ويرتب اليوم ليقلل وقت انتظارك.",
    },
    gender: "man",
    languages: ["ar", "en"],
    taskIds: ["driving", "delivery", "office", "shopping"],
    yearsOfExperience: 9,
    photo: null,
  },
  {
    id: "mariam",
    name: { en: "Mariam", ar: "مريم" },
    bio: {
      en: "Calm and organised. She enjoys preparing a home for guests.",
      ar: "هادئة ومنظمة، وتحب تجهيز المنزل لاستقبال الضيوف.",
    },
    gender: "woman",
    languages: ["ar", "en", "fr"],
    taskIds: ["events", "home", "shopping", "driving"],
    yearsOfExperience: 7,
    photo: null,
  },
  {
    id: "daniel",
    name: { en: "Daniel", ar: "دانيال" },
    bio: {
      en: "A former hotel team member who notices the small details.",
      ar: "عمل سابقاً في الفنادق وينتبه إلى أدق التفاصيل.",
    },
    gender: "man",
    languages: ["en", "tl"],
    taskIds: ["events", "home", "driving", "shopping"],
    yearsOfExperience: 11,
    photo: null,
  },
  {
    id: "priya",
    name: { en: "Priya", ar: "بريا" },
    bio: {
      en: "Good at sorting busy homes, long shopping lists and full cupboards.",
      ar: "تجيد ترتيب المنازل المزدحمة وقوائم التسوق الطويلة والخزائن الممتلئة.",
    },
    gender: "woman",
    languages: ["en", "hi"],
    taskIds: ["home", "shopping", "events"],
    yearsOfExperience: 6,
    photo: null,
  },
  {
    id: "imran",
    name: { en: "Imran", ar: "عمران" },
    bio: {
      en: "Always on time. He sends parcels and papers where they need to go.",
      ar: "ملتزم بالمواعيد، ويوصل الطرود والأوراق إلى وجهتها.",
    },
    gender: "man",
    languages: ["en", "ur", "hi", "ar"],
    taskIds: ["driving", "delivery", "office"],
    yearsOfExperience: 8,
    photo: null,
  },
  {
    id: "grace",
    name: { en: "Grace", ar: "غريس" },
    bio: {
      en: "Friendly and quick. She can shop, collect and tidy in one day.",
      ar: "ودودة وسريعة، وتستطيع التسوق والاستلام والترتيب في يوم واحد.",
    },
    gender: "woman",
    languages: ["en", "tl"],
    taskIds: ["shopping", "delivery", "home", "driving"],
    yearsOfExperience: 5,
    photo: null,
  },
  {
    id: "khaled",
    name: { en: "Khaled", ar: "خالد" },
    bio: {
      en: "Patient with paperwork and used to government offices.",
      ar: "صبور في إنجاز الأوراق ومعتاد على الدوائر الحكومية.",
    },
    gender: "man",
    languages: ["ar"],
    taskIds: ["office", "driving", "delivery", "events"],
    yearsOfExperience: 12,
    photo: null,
  },
  {
    id: "noura",
    name: { en: "Noura", ar: "نورة" },
    bio: {
      en: "Helps with appointments, gifts and family gatherings.",
      ar: "تساعد في المواعيد والهدايا والتجمعات العائلية.",
    },
    gender: "woman",
    languages: ["ar", "en"],
    taskIds: ["driving", "shopping", "events", "office"],
    yearsOfExperience: 4,
    photo: null,
  },
];

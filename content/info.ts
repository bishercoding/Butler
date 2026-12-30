import type { Locale } from "@/lib/i18n";

export type InfoPage = "help" | "rules" | "privacy";
type Section = { title: string; text: string[] };

// {hours}, {minutes} and {extra} are filled in from the settings.
export const infoTexts: Record<Locale, Record<InfoPage, Section[]>> = {
  en: {
    help: [
      { title: "How do I book?", text: ["Choose a butler and a free date. Create an account, add your ID, then choose the time, tasks and address.", "Your dates are held for {minutes} minutes while you check the summary."] },
      { title: "How do I talk to my butler?", text: ["Open your booking under My account. The WhatsApp button is there until 24 hours after the booking ends."] },
      { title: "How do I cancel?", text: ["Open your booking and choose Cancel booking. It is free until {hours} hours before the start."] },
      { title: "What if my butler cannot come?", text: ["You choose: another butler, new dates, or a free cancellation. You will see this on your booking."] },
      { title: "How do I pay?", text: ["Online payment is coming soon. We never ask for card details on this website."] },
    ],
    rules: [
      { title: "A day and a week", text: ["A day is 8 hours. A week is 6 days in a row, 8 hours a day. After that, your butler has a rest day.", "Extra hours are possible, up to 2 a day, and cost {extra} each."] },
      { title: "In your home", text: ["You must be 21 or older to book. An adult must be at home while the butler is inside."] },
      { title: "What a butler cannot do", text: ["Anything illegal, anything with alcohol or drugs, carrying large amounts of cash, medical care, looking after children alone, and dangerous work.", "Your butler may refuse an unsafe task."] },
      { title: "Shopping", text: ["The price does not include what you buy. You pay the shop yourself."] },
      { title: "Cancelling", text: ["Cancelling is free until {hours} hours before the start. After that, the full price is due."] },
    ],
    privacy: [
      { title: "This is a demo", text: ["Please use made-up details. No SMS is sent and no real Civil ID is collected."] },
      { title: "What we save", text: ["Your name, phone number, bookings, notes and addresses. They are saved in a database in India."] },
      { title: "Who can see it", text: ["You and the Butler office team. Your butler gets the details of your visit. If you write a review, everyone can see your first name, stars and comment."] },
      { title: "The AI booking helper", text: ["If you use it, the text you type there is sent through OpenRouter to an AI company, which reads it and suggests choices. We do not send your name, phone number, ID or saved address."] },
      { title: "What your browser keeps", text: ["Your sign-in and the answers in the booking form, so you do not lose them. There are no advertising cookies."] },
    ],
  },
  ar: {
    help: [
      { title: "كيف أحجز؟", text: ["اختر البتلر وتاريخاً متاحاً. أنشئ حساباً وأضف بطاقتك، ثم اختر الوقت والمهام والعنوان.", "نحجز لك التاريخ مؤقتاً لمدة {minutes} دقيقة بينما تراجع الملخص."] },
      { title: "كيف أتواصل مع البتلر؟", text: ["افتح حجزك من صفحة حسابي. يبقى زر واتساب متاحاً حتى 24 ساعة بعد انتهاء الحجز."] },
      { title: "كيف ألغي الحجز؟", text: ["افتح حجزك واختر إلغاء الحجز. الإلغاء مجاني حتى {hours} ساعة قبل موعد البدء."] },
      { title: "ماذا لو تعذّر حضور البتلر؟", text: ["الاختيار لك: بتلر آخر، أو تاريخ جديد، أو إلغاء مجاني. سيظهر ذلك في صفحة حجزك."] },
      { title: "كيف أدفع؟", text: ["الدفع الإلكتروني قريباً. لا نطلب بيانات البطاقة البنكية في هذا الموقع أبداً."] },
    ],
    rules: [
      { title: "اليوم والأسبوع", text: ["اليوم 8 ساعات. الأسبوع 6 أيام متتالية، 8 ساعات يومياً، ثم يوم راحة للبتلر.", "يمكن إضافة ساعات، بحد أقصى ساعتان يومياً، وسعر الساعة {extra}."] },
      { title: "في منزلك", text: ["يجب أن يكون عمرك 21 سنة أو أكثر للحجز، وأن يوجد شخص بالغ في المنزل أثناء وجود البتلر."] },
      { title: "ما لا يمكن للبتلر القيام به", text: ["أي شيء مخالف للقانون أو يتعلق بالكحول أو المخدرات، وحمل مبالغ نقدية كبيرة، والرعاية الطبية، ورعاية الأطفال دون شخص بالغ، والأعمال الخطرة.", "يحق للبتلر رفض أي مهمة غير آمنة."] },
      { title: "التسوق", text: ["لا يشمل السعر ما تشتريه. تدفع أنت للمتجر مباشرة."] },
      { title: "الإلغاء", text: ["الإلغاء مجاني حتى {hours} ساعة قبل موعد البدء. بعد ذلك يُستحق السعر كاملاً."] },
    ],
    privacy: [
      { title: "هذه نسخة تجريبية", text: ["يرجى استخدام بيانات وهمية. لا تُرسل أي رسائل ولا نجمع أي بطاقة مدنية حقيقية."] },
      { title: "ما الذي نحفظه", text: ["اسمك ورقم هاتفك وحجوزاتك وملاحظاتك وعناوينك. تُحفظ في قاعدة بيانات في الهند."] },
      { title: "من يمكنه رؤيتها", text: ["أنت وفريق مكتب بتلر. يحصل البتلر على تفاصيل زيارتك. إذا كتبت تقييماً، فسيرى الجميع اسمك الأول والنجوم والتعليق."] },
      { title: "مساعد الحجز بالذكاء الاصطناعي", text: ["إذا استخدمته، يُرسل النص الذي تكتبه فيه عبر OpenRouter إلى شركة ذكاء اصطناعي تقرؤه وتقترح الاختيارات. لا نرسل اسمك أو رقم هاتفك أو بطاقتك أو عنوانك المحفوظ."] },
      { title: "ما الذي يحفظه متصفحك", text: ["تسجيل دخولك وإجاباتك في نموذج الحجز حتى لا تفقدها. لا توجد ملفات تعريف ارتباط للإعلانات."] },
    ],
  },
};

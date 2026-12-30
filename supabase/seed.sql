-- Sample data for the demo. The people, reviews and prices are invented.

insert into public.tasks (id, name_en, name_ar, sort_order) values
  ('driving', 'Driving', 'القيادة', 1),
  ('shopping', 'Shopping', 'التسوق', 2),
  ('delivery', 'Pick-up and delivery', 'الاستلام والتوصيل', 3),
  ('home', 'Home help', 'المساعدة المنزلية', 4),
  ('events', 'Guests and events', 'الضيوف والمناسبات', 5),
  ('office', 'Office errands', 'المعاملات', 6);

insert into public.butlers (id, name_en, name_ar, bio_en, bio_ar, gender, languages, years_of_experience, sort_order) values
  ('yousef', 'Yousef', 'يوسف', 'Knows Kuwait''s roads well and plans the day so you wait less.', 'يعرف طرق الكويت جيداً ويرتب اليوم ليقلل وقت انتظارك.', 'man', array['ar', 'en'], 9, 1),
  ('mariam', 'Mariam', 'مريم', 'Calm and organised. She enjoys preparing a home for guests.', 'هادئة ومنظمة، وتحب تجهيز المنزل لاستقبال الضيوف.', 'woman', array['ar', 'en', 'fr'], 7, 2),
  ('daniel', 'Daniel', 'دانيال', 'A former hotel team member who notices the small details.', 'عمل سابقاً في الفنادق وينتبه إلى أدق التفاصيل.', 'man', array['en', 'tl'], 11, 3),
  ('priya', 'Priya', 'بريا', 'Good at sorting busy homes, long shopping lists and full cupboards.', 'تجيد ترتيب المنازل المزدحمة وقوائم التسوق الطويلة والخزائن الممتلئة.', 'woman', array['en', 'hi'], 6, 4),
  ('imran', 'Imran', 'عمران', 'Always on time. He sends parcels and papers where they need to go.', 'ملتزم بالمواعيد، ويوصل الطرود والأوراق إلى وجهتها.', 'man', array['en', 'ur', 'hi', 'ar'], 8, 5),
  ('grace', 'Grace', 'غريس', 'Friendly and quick. She can shop, collect and tidy in one day.', 'ودودة وسريعة، وتستطيع التسوق والاستلام والترتيب في يوم واحد.', 'woman', array['en', 'tl'], 5, 6),
  ('khaled', 'Khaled', 'خالد', 'Patient with paperwork and used to government offices.', 'صبور في إنجاز الأوراق ومعتاد على الدوائر الحكومية.', 'man', array['ar'], 12, 7),
  ('noura', 'Noura', 'نورة', 'Helps with appointments, gifts and family gatherings.', 'تساعد في المواعيد والهدايا والتجمعات العائلية.', 'woman', array['ar', 'en'], 4, 8);

insert into public.butler_tasks (butler_id, task_id) values
  ('yousef', 'driving'),
  ('yousef', 'delivery'),
  ('yousef', 'office'),
  ('yousef', 'shopping'),
  ('mariam', 'events'),
  ('mariam', 'home'),
  ('mariam', 'shopping'),
  ('mariam', 'driving'),
  ('daniel', 'events'),
  ('daniel', 'home'),
  ('daniel', 'driving'),
  ('daniel', 'shopping'),
  ('priya', 'home'),
  ('priya', 'shopping'),
  ('priya', 'events'),
  ('imran', 'driving'),
  ('imran', 'delivery'),
  ('imran', 'office'),
  ('grace', 'shopping'),
  ('grace', 'delivery'),
  ('grace', 'home'),
  ('grace', 'driving'),
  ('khaled', 'office'),
  ('khaled', 'driving'),
  ('khaled', 'delivery'),
  ('khaled', 'events'),
  ('noura', 'driving'),
  ('noura', 'shopping'),
  ('noura', 'events'),
  ('noura', 'office');

insert into public.cars (plate_number, butler_id) values
  ('SAMPLE 1', 'yousef'),
  ('SAMPLE 2', 'mariam'),
  ('SAMPLE 3', 'daniel'),
  ('SAMPLE 4', 'imran'),
  ('SAMPLE 5', 'grace'),
  ('SAMPLE 6', 'khaled'),
  ('SAMPLE 7', 'noura');

insert into public.settings (day_price_fils, week_price_fils, overtime_hour_fils, prices_are_samples, start_times,
  max_days_ahead, min_hours_before_start, free_cancel_hours, hold_minutes) values
  (25000, 130000, 4000, true, array['08:00', '09:00', '10:00', '11:00', '12:00'], 60, 12, 24, 15);

insert into public.reviews (butler_id, author_en, author_ar, stars, comment_en, comment_ar) values
  ('yousef', 'Fatma', 'فاطمة', 5, 'Finished five errands before lunch.', 'أنجز خمسة مشاوير قبل الظهر.'),
  ('yousef', 'Ali', 'علي', 4, 'Safe driver and very polite.', 'قيادته آمنة وتعامله راقٍ.'),
  ('mariam', 'Sara', 'سارة', 5, 'The house was ready an hour before our guests came.', 'كان البيت جاهزاً قبل وصول الضيوف بساعة.'),
  ('daniel', 'Omar', 'عمر', 5, 'He served the whole dinner with no stress.', 'تولى الضيافة في العشاء كله بكل سهولة.'),
  ('daniel', 'Huda', 'هدى', 5, 'We booked him for a second week.', 'حجزناه لأسبوع ثانٍ.'),
  ('priya', 'Lulwa', 'لولوة', 4, 'My kitchen is finally organised.', 'أخيراً أصبح مطبخي مرتباً.'),
  ('imran', 'Bader', 'بدر', 5, 'Arrived early and kept me updated.', 'وصل مبكراً وأبقاني على اطلاع.'),
  ('grace', 'Dana', 'دانة', 4, 'Found everything on a difficult list.', 'وجدت كل ما في قائمة صعبة.'),
  ('khaled', 'Nasser', 'ناصر', 5, 'Saved me a whole morning of waiting.', 'وفر عليّ صباحاً كاملاً من الانتظار.');

-- Counted from the day this runs.
insert into public.blocked_dates (butler_id, date, reason)
select butler_id, (now() at time zone 'Asia/Kuwait')::date + in_days, 'Sample day off'
from (values ('priya', 10), ('priya', 11), ('noura', 5)) as away (butler_id, in_days);

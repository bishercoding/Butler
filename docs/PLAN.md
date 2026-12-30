# Build Plan: Version 1

Based on [PRD.md](PRD.md) · 30 December 2026

The build has two parts:

- **Part 1: Demo.** Every screen works, using sample data. There is no database. It runs on Vercel.
- **Part 2: Real app.** Supabase replaces the sample data. Real customers can use it only after this part.

Each milestone ends with:
- **Try it:** something a person can open and use.
- **Commit:** one commit with all the work for that milestone.

Tick the box when the milestone is tried and committed.

## What the demo cannot do

- Bookings are saved only in the visitor's own browser. Another phone or computer does not see them.
- The admin pages show only bookings made in the same browser. They have no real login, so they hold only sample data.
- No SMS is sent. The demo shows a sample code on the screen.
- **No real Civil ID is collected.** The demo uses a sample picture and has no upload.
- A "Demo" banner is on every page, and search engines are asked not to list the site.

## 1. How the pieces fit

| Part | Tool | What it does |
|---|---|---|
| Website | Next.js 16, React 19, TypeScript | All customer and admin screens |
| Style | Tailwind CSS 4 | Colours, spacing and right-to-left layout |
| Hosting | Vercel | Puts the site online after each push |
| Demo data | Files in the project | Sample butlers, tasks, prices and reviews |
| Demo bookings | Browser storage (localStorage) | Keeps a visitor's bookings on their device |
| WhatsApp | A normal WhatsApp link | Opens a chat with the booking number written |
| Part 2 only | Supabase | Database, phone login and private photos |
| Part 2 only | An SMS company | Sends login codes |

### Folder layout (one repo)

```text
app/
  [lang]/          customer pages, in /en and /ar
  [lang]/admin/    admin pages
components/        shared buttons, cards and forms
content/           English and Arabic text
lib/
  data/            the only place that reads or saves data
  rules/           dates, prices, holds and cancelling
  sample/          sample butlers, tasks and reviews
docs/              PRD and this plan
```

### Rules for the whole build

- **Data:** screens never read sample files or browser storage directly. They use `lib/data`. In Part 2, we change `lib/data` and keep the screens.
- **Money:** save fils as whole numbers. Show KWD with 3 decimals. Never use decimals for calculations.
- **Time:** use Kuwait time (`Asia/Kuwait`). Save a booking day as a date, not a date and time.
- **Languages:** every text is in Arabic and English from the first milestone. Check each screen in both directions.
- **Rules in one place:** booking rules live in `lib/rules` and have automatic tests.
- **Undecided numbers:** prices and time limits live in one settings file, later a `settings` table. Sample prices are marked as samples.
- **Payment:** never ask for card or bank details.
- **Privacy:** never put a real person's ID, phone or address in the demo or in the repo. The repo is public.
- **Next.js:** version 16 has changes. Read the guides in `node_modules/next/dist/docs/` before writing code.

## 2. Milestones

# Part 1: Demo without a database

### Phase A: Foundations

- [x] **M1. Look, languages and Vercel**
  - Replace the starter page with the Butler name, colours, fonts, header and footer
  - Pages in `/en` and `/ar`, with a language button and right-to-left Arabic
  - Demo banner, and the site put online with Vercel
  - Data: none
  - **Try it:** open the Vercel link on a phone. Change to Arabic. The whole layout turns around.
  - **Commit:** `Add Butler look, Arabic and English, and Vercel hosting`

- [x] **M2. Sample data and booking rules**
  - 8 sample butlers (men and women), tasks, reviews and settings
  - The `lib/data` layer and the test tool
  - Rules for free dates, a 6-day week, the rest day, prices and the 24-hour limit
  - Data: butlers, tasks, reviews, settings
  - **Try it:** run the tests. A week that covers a booked day is refused. A 7th work day in a row is refused.
  - **Commit:** `Add sample data and booking rules with tests`

### Phase B: Finding a butler

- [x] **M3. Home page and butler list**
  - Home page: what Butler does, how it works, prices and some butlers
  - Butler list with filters: dates, male or female, language and task
  - A helpful message when no one matches
  - **Try it:** filter for a woman who speaks Arabic and is free on a date. Only matching butlers show.
  - **Commit:** `Add home page and butler list with filters`

- [x] **M4. Butler page**
  - Photo, bio, skills, languages, experience, rating and reviews
  - Calendar of free dates, and a "Book" button
  - **Try it:** open a butler. Booked days and rest days cannot be chosen.
  - **Commit:** `Add butler page with calendar and reviews`

### Phase C: Booking

- [x] **M5. Demo account and ID status**
  - Sign up with a Kuwait number and a sample code
  - Civil ID step with a sample picture and the statuses: waiting, approved, rejected
  - A small "Demo controls" box: approve or reject the ID, change today's date and time, and reset everything
  - Data: customer, ID check
  - **Try it:** sign up and try to book. You are stopped while the ID is waiting. Approve it in Demo controls, and you can continue.
  - **Commit:** `Add demo account and ID status`

- [x] **M6. Booking steps**
  - Day or week, dates and start time
  - Tasks and notes, address, and rules (adult at home, banned tasks)
  - Driving shows only for butlers who can drive
  - Going back keeps the answers
  - Data: addresses, draft booking
  - **Try it:** book a week. You see 6 days and the rest day. You cannot continue without accepting the rules.
  - **Commit:** `Add booking steps`

- [x] **M7. Summary, hold and payment step**
  - Full price in KWD, and a 15-minute hold with a timer
  - Payment step that says online payment is coming soon
  - "Confirm booking" makes it Confirmed and Not collected
  - Free dates are checked again when confirming
  - Data: bookings, booking days
  - **Try it:** open the same butler and date in two tabs. Only one tab can hold the date. The other sees a clear message and other free butlers. Let a hold end, and the date opens again.
  - **Commit:** `Add booking summary, hold and payment step`

- [x] **M8. My bookings**
  - Lists of coming and past bookings, and a details page
  - WhatsApp button with the booking number, and an office number
  - "Book again" fills in the same butler, tasks and address
  - **Try it:** open WhatsApp from a booking and see the message ready. Use "Book again" and choose only new dates.
  - **Commit:** `Add my bookings, WhatsApp and book again`

### Phase D: Admin demo

- [x] **M9. Admin bookings and calendar**
  - Today page, bookings list and details, and one calendar for all butlers
  - Record overtime, up to 2 hours a day
  - Data: overtime
  - **Try it:** make a booking as a customer, then find it in the admin calendar. Add 3 hours of overtime. It is refused.
  - **Commit:** `Add admin bookings, calendar and overtime`

- [ ] **M10. Admin butlers, IDs and settings**
  - Add, edit and hide butlers, link cars, and block dates
  - Approve or reject IDs with a reason
  - Change prices, tasks and time limits
  - Data: cars, blocked dates
  - **Try it:** change the day price. A new booking uses it, and an old booking keeps its price.
  - **Commit:** `Add admin butlers, ID checks and settings`

### Phase E: When plans change

- [ ] **M11. Cancelling**
  - Free until 24 hours before the start. After that, it is marked Cancelled late.
  - The rule is shown before the customer confirms
  - **Try it:** use Demo controls to move to 25 hours before a booking and cancel for free. Do it again at 23 hours. It is marked late.
  - **Commit:** `Add booking cancellation`

- [ ] **M12. Absent butler**
  - Admin marks a butler absent on a booking
  - The customer chooses a replacement, new dates or a free cancellation
  - If a week has started, only the days left change
  - Data: absences
  - **Try it:** mark a butler absent on day 3 of a week. Choose a replacement. Days 1 and 2 keep the first butler.
  - **Commit:** `Add absent butler choices`

- [ ] **M13. Reviews**
  - Stars and a comment, within 14 days after the end
  - Admin can hide a review but not edit it
  - **Try it:** review a finished booking. Try to review it again. You are stopped.
  - **Commit:** `Add reviews`

- [ ] **M14. Demo check**
  - Rules, privacy and help pages in both languages
  - Test on phone and computer, with a keyboard, and with slow internet
  - Show the demo to 5 people and write down what confuses them
  - **Try it:** a person who has not seen Butler books a day without help.
  - **Commit:** `Finish the Butler demo`

# Part 2: Real app with Supabase

Start this part when the owner is happy with the demo.

### Phase F: Real data

- [ ] **M15. Supabase and tables**
  - Create the project, all tables and the access rules
  - Butlers, tasks, reviews and settings are read from the database
  - Tables: all tables in section 3
  - **Try it:** change a butler's bio in the database and see it on the site. A visitor cannot read any customer or booking.
  - **Commit:** `Add Supabase tables and access rules`

- [ ] **M16. Real login and admin access**
  - Phone login with real SMS codes, with limits on tries
  - Admin accounts with a safer login. Every admin action is checked on the server.
  - **Try it:** log in with a real phone. Open an admin link as a customer. You are blocked.
  - **Commit:** `Add phone login and admin access`

- [ ] **M17. Real Civil ID checks**
  - Upload to private storage, with limits on file type and size
  - Record each time an admin opens a photo
  - Delete photos 30 days after approval
  - **Try it:** upload a test picture. Open its link as another customer. You are blocked.
  - **Commit:** `Add private Civil ID checks`

- [ ] **M18. Real bookings**
  - Move holds, bookings, addresses, cancelling, absences and reviews to the database
  - The database itself refuses two bookings for one butler on one day
  - The server calculates the price and never trusts the browser
  - Remove browser storage, the Demo controls and the banner
  - **Try it:** two people on two phones confirm the same butler and date at the same moment. Only one succeeds.
  - **Commit:** `Move bookings to Supabase`

### Phase G: Admin and launch

- [ ] **M19. Real admin**
  - Connect all admin pages to the database
  - Upload butler photos
  - **Try it:** a booking made on a phone shows on the office computer. Block a date, and customers can no longer choose it.
  - **Commit:** `Connect admin to Supabase`

- [ ] **M20. Launch check**
  - Security check, backups, error alerts and the final web address
  - Real butlers, prices and rules. Remove all sample data.
  - Check that the Vercel and Supabase plans allow business use
  - **Try it:** complete a booking on the final address in both languages, then cancel it.
  - **Commit:** `Prepare Butler for launch`

- [ ] **M21. Pilot**
  - Start with 10 to 20 invited customers and a few butlers
  - Compare the results with the targets in the PRD
  - Fix the biggest problems before opening to everyone
  - **Try it:** 10 real bookings are finished with no double booking.
  - **Commit:** `Fix problems found in the pilot`

**After version 1:** online payment (KNET and cards) and paying back shopping costs.

## 3. Tables

Part 1 uses the same names and shapes in code. The tables are created in M15.

All tables have `id`, `created_at` and `updated_at` unless noted. Money is in fils.

### People

| Table | What it stores |
|---|---|
| `customers` | Name, phone, language and ID status |
| `staff` | Admin users |
| `id_checks` | Photo location, status, reason, who checked it and when |
| `id_photo_views` | Which admin opened an ID photo, and when |
| `addresses` | A customer's saved addresses |

### Butlers

| Table | What it stores |
|---|---|
| `butlers` | Name, photo, bio in both languages, gender, languages, experience, company phone |
| `tasks` | The task list, in both languages |
| `butler_tasks` | Which tasks each butler can do |
| `cars` | Plate number, butler and insurance end date |
| `blocked_dates` | Holidays, sickness and other days off |

### Bookings

| Table | What it stores |
|---|---|
| `bookings` | Customer, main butler, type, start time, address copy, price, status, hold end time, payment status, saved rules |
| `booking_days` | One row for each work day or rest day, with the butler for that day. One butler can have only one row per date. |
| `booking_tasks` | Tasks chosen for a booking |
| `overtime` | Extra hours and price for a day |
| `absences` | Days affected and the customer's choice |
| `reviews` | Stars, comment and if it is hidden |

### Settings

| Table | What it stores |
|---|---|
| `settings` | Prices, start times, hold time and other limits |

## 4. Decisions needed before certain milestones

| Before | Decision (PRD open question) |
|---|---|
| M3 | Prices (1). Until then, the demo uses sample prices. |
| M8 | One WhatsApp number or one for each butler (11). Until then, the demo uses a placeholder. |
| M15 | Can customer data be kept outside Kuwait? This is a new question for the lawyer. |
| M16 | Which SMS company to use, and its cost. This is also new. |
| M17 | Can the company collect Civil IDs, for how long, and who checks them (6, 12) |
| M18 | How money is collected before online payment (3) |
| M20 | Law, damage and accidents, minimum age (5, 7, 8) |
| M20 | Start times, booking limits, team size and far areas (9, 10, 13, 14) |
| M20 | Shopping costs (2). Until then, the customer pays the shop directly. |
| After version 1 | Payment company (4) |

### Assumptions in this plan

- The PRD does not change. Part 1 shows all its features as a demo, and Part 2 makes them real.
- Supabase is the database for Part 2, as the owner said.
- If a replacement finishes a week, the review goes to the main butler.

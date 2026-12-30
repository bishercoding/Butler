# Butler: Product Requirements

Butler is a web app for people in Kuwait. A customer rents a butler for a day or a week. The butler helps with errands such as driving, shopping and work in the home.

**The first version stops at the payment step.** It shows the full price, but it does not take money.

Items marked "(Default — see Open questions)" were not decided by the owner. They are safe starting choices and can change.

## 1. Problem

**Customers today** ask friends, call drivers or search Instagram and WhatsApp for help.

- They need different people for driving, shopping and home help.
- They do not know who is coming to their home.
- Prices and free dates are not clear.

**The Butler team** needs one place to show its butlers, stop double bookings and check customers before a home visit.

## 2. Users

| User | Who they are | Main need |
|---|---|---|
| Visitor | Anyone without an account | See butlers and prices |
| Customer | An adult in Kuwait with an approved Civil ID | Book a trusted butler quickly |
| Admin | The Butler office team | Manage butlers, ID checks and bookings |

**Butlers do not log in.** They are employees of the company. The office gives them their work, and customers reach them on WhatsApp.

**Not included:** freelancers, agencies, company accounts and customers under 21 (Default — see Open questions).

## 3. What each user can do

**Visitor**
- See all butlers and open their pages
- Filter by dates, male or female, and language
- Read the prices, rules and reviews
- Create an account

**Customer**
- Sign up with a phone code and a Civil ID photo
- Book a butler for a day or a week
- Choose tasks from a list and add notes
- See, cancel and repeat bookings
- Open WhatsApp to talk about a confirmed booking
- Leave a review after the booking ends

**Admin**
- Add, edit and hide butlers
- Block dates for holidays and sickness
- Approve or reject Civil IDs
- See and manage all bookings
- Record overtime
- Handle a butler's absence
- Hide reviews that break the rules
- Change prices, tasks and rules

## 4. Features

### First version

**Butler pages**
- Photo, first name, short bio, male or female, languages, tasks and years of experience
- Rating, reviews and a calendar of free dates
- No surname, home address or personal phone number is shown

**Account and identity**
- Sign up with a Kuwait mobile number (+965) and a code by SMS
- The code ends after 5 minutes. A user gets 5 tries.
- The customer uploads the front and back of their Civil ID when creating the account
- Admin approves or rejects it, with a reason. A rejected customer can upload again.
- **A customer can look around while waiting, but cannot book until approved.**
- Goal for checking an ID: within 12 hours (Default — see Open questions)

**Booking**
- **Day:** 8 hours on one date
- **Week:** 6 days in a row, 8 hours a day, with the same butler. The next day is blocked as the butler's rest day.
- Start time is from 8:00 to 12:00 (Default — see Open questions)
- One butler has one booking per day
- Bookings open 60 days ahead and close 12 hours before the start (Default — see Open questions)
- A booking is instant if the dates are free. No one needs to approve it.
- When the customer reaches the summary page, the dates are held for 15 minutes
- If two people choose the same butler and dates, only the first one gets them. The other sees a clear message and other butlers who are free.
- The butler can also not work more than 6 days in a row across different bookings

**Booking steps**
1. Choose a butler
2. Choose day or week, the date and the start time
3. Choose tasks and add notes
4. Enter the address: governorate, area, block, street, building and directions
5. Accept the rules
6. See the summary and the full price in KWD
7. Reach the payment step

**The payment step**
- It shows the total and says that online payment is coming soon
- The customer presses "Confirm booking". The booking becomes **Confirmed** and its payment is marked **Not collected** (Default — see Open questions).
- No card or bank details are asked for or saved

**Tasks**
- **Every butler does every task.** The customer can choose as many as they need.
- The customer picks from: driving, grocery and other shopping, pick-up and delivery, home help, guest and event help, government or office errands, and waiting in line, such as at a restaurant
- "Something else" is a note to the team. It is not a promise that the task will be done.
- Banned: anything illegal, alcohol or drugs, carrying large amounts of cash, medical care, looking after children alone, and dangerous work
- The butler may refuse a banned or unsafe task

**Prices**
- One day price and one week price for all butlers
- Overtime has one hourly price, up to 2 hours a day. Admin records it after it happens.
- Admin sets all prices. Each booking keeps the price it was made with.
- Shopping costs are not part of the booking price

**Car**
- The butler comes in a company car
- Every butler must have a valid driving licence. The office checks it before adding a butler.
- Every butler needs a company car on the days they work

**Home safety**
- Customers can choose a male or female butler
- An adult must be at home while the butler is inside
- The customer accepts this rule on every booking

**Cancelling**
- The customer can cancel for free until 24 hours before the start. The dates open again.
- After that, the full price is due. While payment is off, the app only records a late cancellation.
- Each booking keeps the cancellation rule it was made with

**Butler is absent**
- Admin marks the butler absent. The customer chooses one:
  1. A replacement who is free on the same dates
  2. New dates with the same butler
  3. Cancel for free
- If a week has already started, the choice covers only the days left
- If the customer does not answer, the team calls them

**WhatsApp**
- A confirmed booking shows a WhatsApp button with the booking number already written
- It opens the butler's **company** phone, not a personal one (Default — see Open questions)
- The button is hidden 24 hours after the booking ends
- The booking also shows an office number for emergencies

**Reviews**
- 1 to 5 stars and a short comment
- One review per finished booking, within 14 days
- Admin can hide a review but cannot edit it

**Book again**
- One button starts a new booking with the same butler, tasks and address

**Languages**
- Arabic and English on every customer screen, with right-to-left layout for Arabic

### Later versions

- Online payment with KNET and cards, with refunds
- Paying back the butler for shopping, with receipts
- A page for butlers
- Chat inside the app
- Check-in and check-out
- Bookings longer than one week in one step
- Mobile apps

## 5. Screens

**Public and customer**
1. Home
2. Butler list with filters
3. Butler page
4. Sign up and log in
5. Civil ID upload and status
6. Booking steps
7. Summary and payment step
8. Booking confirmed
9. My bookings
10. Booking details: WhatsApp, cancel, absence choices, book again
11. Write a review
12. Profile and saved addresses
13. Rules, privacy and help

**Admin**
1. Today: visits, IDs to check, problems
2. Bookings list and details
3. Calendar for all butlers
4. Butlers: add, edit and block dates
5. Civil ID checks
6. Reviews
7. Settings: prices, tasks, times and rules

## 6. Data

| Item | Key fields |
|---|---|
| Customer | name, phone, language, ID status |
| ID check | photos, status, reason, checked by, checked at |
| Butler | name, photo, bio (both languages), gender, languages, company phone, active |
| Car | plate number, butler, insurance end date |
| Blocked date | butler, date, reason |
| Booking | number, customer, butler, type, dates, start time, address, notes, status, price, payment status, saved rules |
| Booking task | booking, task |
| Overtime | booking, date, hours, price |
| Absence | booking, days affected, customer's choice |
| Address | customer, governorate, area, block, street, building, directions |
| Review | booking, stars, comment, hidden |
| Setting | name, value |

**Booking status:** Held → Confirmed → Finished. It can also be Expired, Cancelled, Cancelled late or Needs customer choice.

**Sensitive data**
- Civil ID photos are private. Only admins can open them, and each opening is recorded.
- Photos are deleted 30 days after approval. The app keeps only the result (Default — see Open questions).
- Addresses are seen only by the customer and admins. The office shares them with the assigned butler.
- Money is saved in fils as whole numbers. 1 KWD is 1,000 fils and is shown with 3 decimals.
- All dates use Kuwait time.

## 7. Out of scope for the first version

- Taking money, saving cards, refunds and invoices
- Billing customers for shopping
- Butler accounts
- Chat inside the app
- Freelancers and agencies
- Different prices for different butlers
- Service outside Kuwait

## 8. Success

These targets are **proposed**. The owner has not set them.

| Goal | Measure | Target after 3 months |
|---|---|---|
| People book | Confirmed bookings | 100 |
| Booking is easy | Approved customers who make a booking | 30% |
| ID checks are fast | IDs checked within 12 hours | 90% |
| Customers return | Customers who book twice | 25% |
| Service is good | Average rating | 4.5 out of 5 |
| No double bookings | Two bookings for one butler on one day | 0 |

## 9. Open questions

**Money**
1. What are the day, week and overtime prices?
2. The plan is for the butler to pay for shopping and bill the customer later. How is the company paid back? Until this is decided, the customer should pay the shop directly.
3. Before online payment is ready, does the team collect money by payment link or cash, or are bookings only a test?
4. Which payment company will be used later?

**Safety and law**
5. Check with a Kuwaiti lawyer: working hours, rest days, overtime, home visits, and the business licence needed.
6. Is the company allowed to collect Civil ID photos, and how long may it keep them? The default is 30 days after approval.
7. Who pays if something is broken or stolen in a home, or if there is a car accident?
8. Is 21 the right minimum age for customers?

**Product**
9. Are start times from 8:00 to 12:00 right? Later starts may leave too little rest before the next day.
10. Are booking 60 days ahead and closing 12 hours before the start right?
11. Will each butler have a company phone for WhatsApp, or will there be one office number?
12. Who checks IDs at night and on weekends? Is 12 hours possible?

**Launch**
13. How many butlers and cars are there on day one, and how many butlers are women?
14. All of Kuwait is covered. Do far areas such as Al Wafra or Al Abdali need an extra fee, or does travel count in the 8 hours?

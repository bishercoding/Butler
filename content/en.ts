export const en = {
  meta: {
    title: "Butler | A helping hand for your day in Kuwait",
    description:
      "Book a butler in Kuwait for a day or a week to help with driving, shopping, home help and errands.",
  },
  name: "Butler",
  demo: "Demo: this is a preview. Bookings are not open yet.",
  skip: "Skip to content",
  nav: { label: "Main menu", how: "How it works", tasks: "What we do", rules: "Good to know" },
  hero: {
    title: "Your errands, in good hands.",
    text: "Book a butler for a day or a week. They drive, shop, help at home and work through your list, anywhere in Kuwait.",
    action: "See how it works",
  },
  day: {
    title: "An example day",
    items: [
      { time: "9:00 am", task: "Take the car for its service" },
      { time: "11:00 am", task: "Buy the groceries" },
      { time: "2:00 pm", task: "Collect the dry cleaning" },
      { time: "3:30 pm", task: "Get the diwaniya ready for guests" },
    ],
    end: "Finished at 5:00 pm",
  },
  how: {
    title: "How it works",
    steps: [
      { title: "Choose your butler", text: "Read about each butler and pick the person who suits you." },
      { title: "Pick a day or a week", text: "Choose your dates, your start time and the tasks you need done." },
      { title: "Hand over the list", text: "Your butler arrives in a company car, ready to start." },
    ],
  },
  tasks: {
    title: "What a butler can do",
    items: [
      { title: "Driving", text: "Appointments, school runs with an adult, and airport trips." },
      { title: "Shopping", text: "Groceries, gifts and the things you keep forgetting." },
      { title: "Pick-up and delivery", text: "Laundry, parcels and orders across Kuwait." },
      { title: "Home help", text: "Tidying, organising and small jobs around the house." },
      { title: "Guests and events", text: "Setting up, serving and clearing away." },
      { title: "Office errands", text: "Dropping off papers and waiting in line for you." },
    ],
    note: "Need something else? You can add a note when you book, and the team will tell you if it is possible.",
  },
  rules: {
    title: "Good to know",
    items: [
      { term: "A day", text: "8 hours with your butler" },
      { term: "A week", text: "6 days in a row with the same butler" },
      { term: "Your choice", text: "Book a man or a woman" },
      { term: "At home", text: "An adult must be there during the visit" },
      { term: "Cancelling", text: "Free until 24 hours before the start" },
    ],
  },
  footer: "Help with everyday errands, across Kuwait.",
  notFound: {
    title: "We could not find this page",
    text: "The link may be old, or the address may have a mistake.",
    action: "Go to the home page",
  },
};

export type Dictionary = typeof en;

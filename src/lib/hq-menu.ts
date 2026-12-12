/**
 * The HQ price menu: every piece of an HQ Build, its price to Motive11, what it adds to the monthly
 * running cost the business pays the services directly, and Mark's rough working days. The
 * /build-your-hq configurator renders it, and once Mark settles the prices it is the one menu for
 * calls and proposals too, so a price lives here and nowhere else. DRAFT (December 8, 2026): every
 * number is unreviewed; reasoning in AIOS entities/motive11/context/offers/hq-menu-draft.md.
 */

import { pricing } from "./pricing";
import { monitoringIncludes, fractionalIncludes } from "./plans";

export type Option = {
  id: string;
  name: string;
  line: string;
  price: number;
  days: number;
  monthly?: number;
  monthlyNote?: string;
  screen?: string;
  max?: number;
  unit?: string;
};

export type Group = { id: string; name: string; line: string; one?: boolean; options: Option[] };

export const BASE = {
  price: pricing.build.rate,
  days: 8,
  monthly: 62,
  monthlyNote: "Hosting, database, email, and bank feeds, plus AI use you cap yourself",
  includes: [
    "One place for your jobs, customers, tasks, calendar, and quotes, set up the way your business works",
    "Your books: your bank and card accounts connected, every transaction sorted, and your profit and loss",
    "Two 2-hour sessions where I learn how your business runs and write it down, so the AI knows it too",
    "A page where your customers log in to see their work and quotes",
    "An AI assistant your team can ask about anything in your HQ",
    "A login for everyone on your team, each seeing what they should",
    "Everything set up in your name, backed up every night",
    "Training for your team when it goes live",
    "30 days of bug fixes after go-live",
  ],
  note: "Your HQ starts empty. To bring your customers and past work in, add \"Move your history in\" below.",
  screens: ["Today", "Work", "Customers", "Quotes", "Tasks", "Calendar", "Books", "Ask"],
};

export const GROUPS: Group[] = [
  {
    id: "industry",
    name: "Your industry",
    line: "Pick the closest. Your HQ talks the way your business does, and the preview beside you switches to a business like yours. It doesn't change the price.",
    one: true,
    options: [
      { id: "pack-home", name: "Home services", line: "Jobs, homeowners, and crews.", price: 0, days: 0 },
      { id: "pack-law", name: "Law firms", line: "Matters, clients, and intake.", price: 0, days: 0 },
      { id: "pack-insurance", name: "Insurance agencies", line: "Accounts, renewals, and service requests.", price: 0, days: 0 },
      { id: "pack-survey", name: "Surveying and engineering", line: "Projects, clients, and proposals.", price: 0, days: 0 },
      { id: "pack-none", name: "A different industry", line: "Your words for your work, set when we start.", price: 0, days: 0 },
    ],
  },
  {
    id: "sales",
    name: "Winning work",
    line: "From the first call to a yes.",
    options: [
      { id: "leads", name: "A lead list", line: "Every call, email, and form in one list, from first contact to won or lost, with how many you win and where they came from.", price: 2500, days: 1.5, screen: "Leads" },
      { id: "forms", name: "Your website's forms go into your lead list", line: "Someone fills out the form on your site, and they show up in your lead list with what they asked. No digging through email.", price: 1500, days: 1 },
      { id: "approve", name: "Customers approve quotes from a link", line: "They open the quote on their phone and tap Approve. You see it the minute they do.", price: 1500, days: 1 },
      { id: "followup", name: "A follow-up when a quote goes quiet", line: "A quote sits a few days with no answer, and a follow-up is drafted for you to send.", price: 1000, days: 0.5 },
      { id: "reviews", name: "A review request when a job is done", line: "When a job is marked done, a review request with your Google link is drafted, ready to send.", price: 1000, days: 0.5 },
    ],
  },
  {
    id: "paid",
    name: "Getting paid",
    line: "Invoices out, money in.",
    options: [
      { id: "invoices", name: "Invoices from your HQ", line: "Turn a finished job into an invoice in a click, and see what's paid and what's late.", price: 2500, days: 1.5, screen: "Invoices" },
      { id: "cards", name: "Customers pay invoices by card", line: "A Pay button on every invoice, paid into your own card account. The card fees come out of each payment.", price: 1500, days: 1, monthlyNote: "plus card fees" },
      { id: "reminders", name: "Reminders on late invoices", line: "An invoice goes past due, and a polite reminder is drafted for you to send.", price: 750, days: 0.5 },
      { id: "quickbooks", name: "Keep QuickBooks and connect it", line: "If your accountant or payroll runs through QuickBooks, keep it. Your HQ reads your numbers from it instead of your bank.", price: 1500, days: 1 },
    ],
  },
  {
    id: "talk",
    name: "Talking to customers",
    line: "Email and texts from the same place as the work.",
    options: [
      { id: "email", name: "Quotes and invoices from your own email address", line: "They arrive from you@yourbusiness.com instead of a no-reply address, so when a customer answers, it comes to you.", price: 1000, days: 0.5 },
      { id: "texting", name: "Text customers from your HQ", line: "Send and get texts on your business number, kept with the customer's job. Phone carriers take a few weeks to approve a business number.", price: 2500, days: 1.5, monthly: 12, monthlyNote: "plus texts sent", screen: "Messages" },
      { id: "drafts", name: "AI drafts your email replies", line: "Your inbox is read for you, and a reply is drafted for each email that needs one. You read it, fix it if you want, and send.", price: 3500, days: 2, monthly: 10, screen: "Drafts" },
      { id: "calendar", name: "Your HQ on your Google or Outlook calendar", line: "Jobs and appointments from your HQ show up on the calendar you already check.", price: 1000, days: 1 },
    ],
  },
  {
    id: "team",
    name: "Your team",
    line: "Everyone working from the same HQ.",
    options: [
      { id: "crew", name: "Phone logins for your crews", line: "Crews sign in with a PIN and see only their day: where to go and what to do.", price: 2500, days: 2 },
      { id: "import", name: "Move your history in", line: "Your customers and past work brought over from Jobber, spreadsheets, or your old system, so you start with everything.", price: 2500, days: 1.5 },
    ],
  },
  {
    id: "numbers",
    name: "Your numbers",
    line: "Know where the business stands.",
    options: [
      { id: "traffic", name: "Your website's visitors", line: "How many people visit your site, which pages they read, and where they came from.", price: 750, days: 0.5, monthly: 15, screen: "Analytics" },
      { id: "metrics", name: "Your followers and reviews", line: "Your social followers and Google reviews on one page, so you can see if they're growing.", price: 1500, days: 1, screen: "Metrics" },
      { id: "report", name: "A report for a question you have", line: "Ask something like which jobs make you the most money, and get a page that answers it from your HQ, always up to date.", price: 750, days: 0.5, max: 6, unit: "report", screen: "Reports" },
    ],
  },
  {
    id: "replace",
    name: "Replace a tool you pay for",
    line: "Rebuilt inside your HQ, so the subscription goes away. Only tools that store and show your own information, never payments, payroll, or anything that has to be certified.",
    options: [
      { id: "booking", name: "Online booking, instead of Calendly", line: "Customers pick a time on your website from your real calendar, and it lands in your HQ.", price: 2500, days: 1.5, screen: "Bookings" },
      { id: "links", name: "Short links, instead of Bitly", line: "Your own short links for flyers, trucks, and posts, and how many people clicked each one.", price: 750, days: 0.5, screen: "Links" },
      { id: "testimonials", name: "Testimonials, instead of a testimonial app", line: "Collect what customers say about you and show it on your website.", price: 1500, days: 1, screen: "Testimonials" },
      { id: "othertool", name: "Another tool you pay for", line: "Name it on the call. If it only stores and shows your information, it can live in your HQ and the subscription goes away.", price: 2500, days: 1.5, max: 3, unit: "tool" },
    ],
  },
  {
    id: "auto",
    name: "Automations",
    line: "Something you or your team do by hand every week, done for you.",
    options: [
      { id: "automation", name: "Take a weekly chore off your plate", line: "Name something your team does by hand every week, like copying information from one app to another, and it gets done for you. Bigger ones may count as two.", price: 1500, days: 1, max: 6, unit: "automation", screen: "Automations" },
    ],
  },
  {
    id: "website",
    name: "Your website",
    line: "Your site, on the same system as your HQ.",
    options: [
      { id: "site", name: "A new website", line: "Up to 10 pages, written and designed for your business, hosted in your name. Every form lands in your HQ, and you can see who visits.", price: 7500, days: 4, screen: "Website" },
    ],
  },
  {
    id: "time",
    name: "Time with me",
    line: "This isn't software you switch on. I learn your business and build it with you.",
    options: [
      { id: "session", name: "Another working session", line: "Two more hours by video, mapping one part of your business, like how a job gets scheduled. Two are included; bigger teams need more.", price: 750, days: 0.5, max: 6, unit: "session" },
      { id: "onsite", name: "A day at your business", line: "I come to you and sit with the people doing the work. Around Pittsburgh; travel is billed at cost past that.", price: 2500, days: 1, max: 5, unit: "day" },
      { id: "training", name: "More team training", line: "Another two hours teaching your team in your HQ, by video or in person.", price: 750, days: 0.25, max: 6, unit: "session" },
      { id: "selfedit", name: "Learn to change it yourself", line: "I set you up with Claude Code and a safe test copy of your HQ, and teach you to make changes by telling it what you want.", price: 2500, days: 1 },
      { id: "adoption", name: "90 days of help switching over", line: "A weekly check-in, I watch how your team uses it, and I fix what gets in their way. New features are quoted separately.", price: 4500, days: 0 },
    ],
  },
];

// Mark, December 8, 2026: $0, $1,000, and Fractional at $8,000; the $4,000 middle option is gone.
export const AFTER: { id: string; name: string; line: string; monthly: number; includes?: readonly string[]; more?: string }[] = [
  { id: "own", name: "You maintain it", line: `Updates, fixes, and changes are yours. When you want more built, a build day with me is ${"$" + pricing.buildDay.rate.toLocaleString("en-US")}.`, monthly: 0 },
  { id: "eyes", name: "I keep an eye on it", line: "No new features: anything new is quoted separately.", monthly: pricing.monitoring.monthly, includes: monitoringIncludes },
  { id: "building", name: "I keep building it", line: "Fractional: I'm your AI and systems lead, three months at a time.", monthly: Number(pricing.fractional.monthly.replace(/,/g, "")), includes: fractionalIncludes, more: "/fractional" },
];

// Everything "You maintain it" hands the business, shown before they can pick it (Mark, December 11, 2026:
// spell it out plainly enough to be a little overwhelming). Plain words for an owner; the reasoning is
// AIOS entities/motive11/context/offers/the-build.md, "Sell what comes after by the cost of ownership".
export const RUN_IT_YOURSELF = [
  "Keeping a current card on every service in your name. One expired card can take your HQ down.",
  "Installing security fixes and software upgrades, including the ones that have to be done by hand.",
  "Keeping up when a service changes its rules, prices, or how it connects: texting registration, card payments, email sending, hosting.",
  "Reading the backup alerts, and knowing how to restore when something goes wrong.",
  "Finding and fixing what breaks, and testing each fix on a copy before it touches the real thing.",
  "Adding and removing staff, roles, and logins.",
  "The AI: its key, its monthly spending cap, and switching over when a model is retired.",
  "Changing your HQ every time your business changes: new services, prices, people, and steps.",
];

// Working days are Mark's rough estimate of his own build time, never shown per item; the page turns the
// sum into a range of weeks, and the written plan sets the real date after the learning sessions.
export const PACE = { daysPerWeek: 4, slack: 1.4 };

export const GUARANTEE = "Every bug found in the first 30 days after go-live is fixed at no charge.";

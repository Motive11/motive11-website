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
    "Your work board, customers, contacts, tasks, calendar, and quotes, named and staged the way you work",
    "Your books: bank and card accounts connected, every transaction sorted, and your profit and loss, so you don't pay QuickBooks to do your bookkeeping",
    "Two working sessions, two hours each, learning how your business runs, written down so every AI works from it",
    "A login for your customers, where they see their work and quotes",
    "An AI assistant your team can ask anything",
    "Logins and roles for your whole team",
    "Your accounts set up in your name, with nightly backups and updates",
    "A training session with your team at go-live",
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
    line: "From the first call to a signed quote.",
    options: [
      { id: "leads", name: "Leads inbox and close rate", line: "Every inquiry in one place, and how many you win.", price: 2500, days: 1.5, screen: "Leads" },
      { id: "forms", name: "Website forms into Leads", line: "Inquiries from your site land in your HQ.", price: 1500, days: 1 },
      { id: "approve", name: "Customers approve quotes online", line: "They say yes from their phone.", price: 1500, days: 1 },
      { id: "followup", name: "Follow-up on unanswered quotes", line: "A nudge goes out so nothing goes cold.", price: 1000, days: 0.5 },
      { id: "reviews", name: "Review requests after a job", line: "Asked at the right moment, every time.", price: 1000, days: 0.5 },
    ],
  },
  {
    id: "paid",
    name: "Getting paid",
    line: "Invoices out, money in.",
    options: [
      { id: "invoices", name: "Send invoices from your HQ", line: "Built from the job, sent in a click.", price: 2500, days: 1.5, screen: "Invoices" },
      { id: "cards", name: "Card payments online", line: "Customers pay from the invoice.", price: 1500, days: 1, monthlyNote: "plus card fees" },
      { id: "reminders", name: "Payment reminders", line: "Late invoices get a polite nudge.", price: 750, days: 0.5 },
      { id: "quickbooks", name: "Keep QuickBooks, connected", line: "Run payroll or taxes through QuickBooks? Keep it, and your HQ reads your numbers from it instead.", price: 1500, days: 1 },
    ],
  },
  {
    id: "talk",
    name: "Talking to customers",
    line: "Email and texts from the same place as the work.",
    options: [
      { id: "email", name: "Email quotes and invoices", line: "Sent from your HQ, from your address.", price: 1000, days: 0.5 },
      { id: "texting", name: "Two-way texting", line: "Text customers from your HQ. Carriers take 1 to 2 weeks to approve it.", price: 2500, days: 1.5, monthly: 12, monthlyNote: "plus texts sent", screen: "Messages" },
      { id: "drafts", name: "Your inbox into Drafts", line: "AI drafts the replies, you approve them.", price: 3500, days: 2, monthly: 10, screen: "Drafts" },
      { id: "calendar", name: "Calendar sync", line: "Shows up on Google or Outlook.", price: 1000, days: 1 },
    ],
  },
  {
    id: "team",
    name: "Your team",
    line: "Everyone working from the same HQ.",
    options: [
      { id: "crew", name: "Field logins on phones", line: "Crews sign in with a PIN and see only their day.", price: 2500, days: 2 },
      { id: "import", name: "Move your history in", line: "Customers and past work from Jobber, spreadsheets, or your old system.", price: 2500, days: 1.5 },
    ],
  },
  {
    id: "numbers",
    name: "Your numbers",
    line: "Know where the business stands.",
    options: [
      { id: "traffic", name: "Website traffic", line: "Visitors and where they came from.", price: 750, days: 0.5, monthly: 15, screen: "Analytics" },
      { id: "metrics", name: "Social and review numbers", line: "Followers and reviews, growing or not.", price: 1500, days: 1, screen: "Metrics" },
      { id: "report", name: "A report you need", line: "Any question about your business, answered as a page from data your HQ already has.", price: 750, days: 0.5, max: 6, unit: "report", screen: "Reports" },
    ],
  },
  {
    id: "replace",
    name: "Replace a tool you pay for",
    line: "Rebuilt inside your HQ, so the subscription goes away. Only tools that are your data and your screens: never payments, payroll, or anything that has to be certified.",
    options: [
      { id: "booking", name: "Online booking", line: "Customers book time from your site, on your real calendar. Instead of Calendly.", price: 2500, days: 1.5, screen: "Bookings" },
      { id: "links", name: "Short links", line: "Your own short links, and who clicked each one. Instead of Bitly.", price: 750, days: 0.5, screen: "Links" },
      { id: "testimonials", name: "Testimonials", line: "Collect what customers say and show it on your site. Instead of a testimonial app.", price: 1500, days: 1, screen: "Testimonials" },
      { id: "othertool", name: "Another tool you pay for", line: "Name it on the call. If it's your data and your screens, it can live in your HQ.", price: 2500, days: 1.5, max: 3, unit: "tool" },
    ],
  },
  {
    id: "auto",
    name: "Automations",
    line: "Something you or your team do by hand every week, done for you.",
    options: [
      { id: "automation", name: "A custom automation", line: "Name the chore on the call. Bigger ones may count as two.", price: 1500, days: 1, max: 6, unit: "automation", screen: "Automations" },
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
      { id: "session", name: "Another working session", line: "Two hours by video, mapping how a part of your business runs. Two are included; bigger teams need more.", price: 750, days: 0.5, max: 6, unit: "session" },
      { id: "onsite", name: "A day at your business", line: "I come to you and sit with the people doing the work. Pittsburgh area; travel billed at cost past that.", price: 2500, days: 1, max: 5, unit: "day" },
      { id: "training", name: "Team training", line: "Two hours with your team in your HQ, by video or on site.", price: 750, days: 0.25, max: 6, unit: "session" },
      { id: "selfedit", name: "Agentic training", line: "I set you up with Claude Code and a safe test copy of your HQ, and teach you to change it yourself by talking to it.", price: 2500, days: 1 },
      { id: "adoption", name: "First 90 days after go-live", line: "A weekly check-in, I watch how your team uses it, and I fix what gets in their way. New features are quoted separately.", price: 4500, days: 0 },
    ],
  },
];

// Mark, December 8, 2026: $0, $1,000, and Fractional at $8,000; the $4,000 middle option is gone.
export const AFTER: { id: string; name: string; line: string; monthly: number; includes?: readonly string[]; more?: string }[] = [
  { id: "own", name: "You run it", line: `Updates, fixes, and changes are yours. When you want more built, a build day with me is ${"$" + pricing.buildDay.rate.toLocaleString("en-US")}.`, monthly: 0 },
  { id: "eyes", name: "I keep an eye on it", line: "No new features: anything new is quoted separately.", monthly: pricing.monitoring.monthly, includes: monitoringIncludes },
  { id: "building", name: "I keep building it", line: "Fractional: I'm your AI and systems lead, three months at a time.", monthly: Number(pricing.fractional.monthly.replace(/,/g, "")), includes: fractionalIncludes, more: "/fractional" },
];

// Everything "You run it" hands the business, shown before they can pick it (Mark, December 11, 2026:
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

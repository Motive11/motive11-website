/**
 * The HQ price menu: every piece of an HQ Build, its price to Motive11, what it adds to the monthly
 * running cost the business pays the services directly, and Mark's rough working days. The
 * /build-your-hq configurator renders it, and once Mark settles the prices it is the one menu for
 * calls and proposals too, so a price lives here and nowhere else. DRAFT (December 8, 2026): every
 * number is unreviewed; reasoning in AIOS entities/motive11/context/offers/hq-menu-draft.md.
 */

import { pricing } from "./pricing";
import { monitoringIncludes, fractionalIncludes } from "./plans";

export type Words = { item: string; items: string; customer: string; customers: string };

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
  // Can't be picked until `needs` is (quotes and invoices need the price book; the money items need the bank feed).
  needs?: string;
  // On the option others need: the line shown over them while they are locked. Always a verb they can do.
  unlock?: string;
  // Industry only: the heading it sits under, the made-up demo business shown, and the HQ's words for it.
  cat?: string;
  demo?: string;
  words?: Words;
};

export type Group = { id: string; name: string; line: string; one?: boolean; options: Option[] };

export const BASE = {
  price: pricing.build.rate,
  days: 6,
  // List prices checked December 12, 2026: Vercel Pro $20, Supabase Pro $25 plus about $10 for the test copy
  // of the database, Postmark $15. AI use is on top, capped by the business.
  monthly: 70,
  monthlyNote: "Hosting, database, and email, plus AI use you cap yourself",
  // Kept small and the same in every industry (Mark, December 12, 2026); everything else is a pick.
  work: {
    b: "Your work, all in one place",
    items: ["Your jobs, and where each one stands", "Customers", "Contacts", "Tasks", "The calendar", "Notifications and search", "Reports on your work"],
  },
  // Called out on its own because it is the center of the HQ, not one screen among many (Mark, December 12, 2026).
  knowledge: {
    b: "Your knowledge, in one place",
    t: "How your business runs, written down: what you sell and for how much, how a job goes from start to finish, who does what, and the answers your team keeps asking for. I write it from two 2-hour sessions with you, your team keeps adding to it, and the AI answers from it.",
  },
  includes: [
    { b: "An AI assistant", t: "your team can ask it about anything in your HQ" },
    { b: "Your whole team", t: "a login for everyone, each seeing what they should" },
    { b: "Safe and in your name", t: "every account in your name, two-step sign-in, a record of who changed what, and a backup every night" },
    { b: "Training", t: "your team trained when it goes live" },
    { b: "30 days of fixes", t: "every bug after go-live fixed at no charge" },
  ],
  note: "Your HQ starts empty. To bring your customers and past work in, add \"Move your history in\" below.",
  screens: ["Today", "Work", "Customers", "Contacts", "Tasks", "Calendar", "Reports", "Knowledge", "Ask"],
};

const HOME = "halden-roofing", LAW = "ashcombe-rhee", INS = "larkfield-insurance", ENG = "corbett-ridge";
const w = (item: string, items: string, customer: string, customers: string): Words => ({ item, items, customer, customers });

// Asked once, with their name, before the menu: it only sets the HQ's words and which made-up business the
// preview shows, never the price. Many industries over four demos on purpose (Mark, December 12, 2026: "I
// want people to feel like their thing gets a little different"). Saved with the build as a pick so Mark
// sees who is looking; every id starts "pack-" because Work HQ's Leads tab reads that as "not a priced pick".
export const INDUSTRY: Group = {
  id: "industry",
  name: "Your industry",
  line: "",
  one: true,
  options: [
    { id: "pack-roofing", cat: "Home services", name: "Roofing", demo: HOME },
    { id: "pack-siding", cat: "Home services", name: "Siding and windows", demo: HOME },
    { id: "pack-gutters", cat: "Home services", name: "Gutters", demo: HOME },
    { id: "pack-hvac", cat: "Home services", name: "Heating and cooling", demo: HOME, words: w("Job", "Jobs", "Customer", "Customers") },
    { id: "pack-plumbing", cat: "Home services", name: "Plumbing", demo: HOME, words: w("Job", "Jobs", "Customer", "Customers") },
    { id: "pack-electrical", cat: "Home services", name: "Electrical", demo: HOME, words: w("Job", "Jobs", "Customer", "Customers") },
    { id: "pack-landscaping", cat: "Home services", name: "Landscaping and lawn care", demo: HOME, words: w("Job", "Jobs", "Client", "Clients") },
    { id: "pack-pest", cat: "Home services", name: "Pest control", demo: HOME, words: w("Service", "Services", "Customer", "Customers") },
    { id: "pack-cleaning", cat: "Home services", name: "Cleaning", demo: HOME, words: w("Job", "Jobs", "Client", "Clients") },
    { id: "pack-painting", cat: "Home services", name: "Painting", demo: HOME, words: w("Project", "Projects", "Homeowner", "Homeowners") },
    { id: "pack-remodeling", cat: "Home services", name: "Remodeling", demo: HOME, words: w("Project", "Projects", "Homeowner", "Homeowners") },
    { id: "pack-contracting", cat: "Home services", name: "General contracting", demo: HOME, words: w("Project", "Projects", "Client", "Clients") },
    { id: "pack-pools", cat: "Home services", name: "Pools and spas", demo: HOME, words: w("Job", "Jobs", "Customer", "Customers") },
    { id: "pack-home", cat: "Home services", name: "Other home services", demo: HOME, words: w("Job", "Jobs", "Customer", "Customers") },
    { id: "pack-law-injury", cat: "Law", name: "Personal injury", demo: LAW, words: w("Case", "Cases", "Client", "Clients") },
    { id: "pack-law-family", cat: "Law", name: "Family law", demo: LAW },
    { id: "pack-law-estate", cat: "Law", name: "Estate planning", demo: LAW },
    { id: "pack-law-business", cat: "Law", name: "Business law", demo: LAW },
    { id: "pack-law-defense", cat: "Law", name: "Criminal defense", demo: LAW, words: w("Case", "Cases", "Client", "Clients") },
    { id: "pack-law-employment", cat: "Law", name: "Employment law", demo: LAW, words: w("Case", "Cases", "Client", "Clients") },
    { id: "pack-law", cat: "Law", name: "Another kind of law firm", demo: LAW },
    { id: "pack-insurance", cat: "Insurance", name: "Independent agency", demo: INS },
    { id: "pack-ins-commercial", cat: "Insurance", name: "Commercial insurance", demo: INS },
    { id: "pack-ins-personal", cat: "Insurance", name: "Home and auto", demo: INS },
    { id: "pack-ins-benefits", cat: "Insurance", name: "Employee benefits", demo: INS },
    { id: "pack-ins-life", cat: "Insurance", name: "Life and health", demo: INS },
    { id: "pack-survey", cat: "Engineering and surveying", name: "Land surveying", demo: ENG },
    { id: "pack-eng-civil", cat: "Engineering and surveying", name: "Civil engineering", demo: ENG },
    { id: "pack-eng-structural", cat: "Engineering and surveying", name: "Structural engineering", demo: ENG },
    { id: "pack-eng-environmental", cat: "Engineering and surveying", name: "Environmental consulting", demo: ENG },
    { id: "pack-eng-architecture", cat: "Engineering and surveying", name: "Architecture", demo: ENG },
    { id: "pack-none", name: "Something else", demo: HOME, words: w("Job", "Jobs", "Customer", "Customers") },
  ].map((o) => ({ ...o, line: "", price: 0, days: 0 })),
};

// The groups follow the HQ's own sidebar, in its order, so a pick lands where they just read about it
// (Mark, December 12, 2026); Time with me has no screen and comes last.
export const GROUPS: Group[] = [
  {
    id: "workspace",
    name: "Workspace",
    line: "The work itself, and the people out doing it.",
    options: [
      { id: "crew", name: "Phone logins for your crews", line: "Crews sign in with a PIN and see only their day: where to go and what to do.", price: 2500, days: 2 },
      { id: "texting", name: "Text customers from your HQ", line: "Send and get texts on your business number, kept with the customer's job. Phone carriers take a few weeks to approve a business number, and texting costs about $12 a month plus about a cent a text.", price: 5000, days: 3, monthly: 12, monthlyNote: "plus texts sent", screen: "Messages" },
      { id: "calendar", name: "Your HQ on your Google or Outlook calendar", line: "Jobs and appointments from your HQ show up on the calendar you already check.", price: 1000, days: 1 },
      { id: "import", name: "Move your history in", line: "Your customers and past work brought over from Jobber, spreadsheets, or your old system, so you start with everything.", price: 2500, days: 1.5 },
    ],
  },
  {
    id: "sales",
    name: "Sales",
    line: "From the first call to a yes.",
    options: [
      { id: "leads", name: "A lead list", line: "Every call, email, and form in one list, from first contact to won or lost, with how many you win and where they came from.", price: 2500, days: 1.5, screen: "Leads" },
      { id: "booking", name: "Online booking, instead of Calendly", line: "Customers pick a time on your website from your real calendar, and it lands in your HQ.", price: 2500, days: 1.5, screen: "Bookings" },
      { id: "pricebook", name: "A price book", line: "Everything you sell and what you charge for it, in one list. Quotes and invoices are built from it, so nobody types a price twice.", price: 1500, days: 1, screen: "Price Book", unlock: "Add a price book above to unlock these" },
      { id: "quotes", name: "Quotes", line: "Build a quote from your price book in a few minutes, send it, and see which ones are still waiting on an answer.", price: 2000, days: 1, screen: "Quotes", needs: "pricebook", unlock: "Add quotes above to unlock these" },
      { id: "approve", name: "Customers approve quotes from a link", line: "They open the quote on their phone and tap Approve. You see it the minute they do.", price: 1500, days: 1, needs: "quotes" },
      { id: "followup", name: "A follow-up when a quote goes quiet", line: "A quote sits a few days with no answer, and a follow-up is drafted for you to send.", price: 1000, days: 0.5, needs: "quotes" },
    ],
  },
  {
    id: "marketing",
    name: "Marketing",
    line: "Connect the site you have, or get a new one you own, built the same way as your HQ.",
    options: [
      { id: "site", name: "A new website", line: "Up to 10 pages, written and designed for your business, built the same way as your HQ, and yours. Every inquiry lands in your HQ, and you can see who visits.", price: 5000, days: 4, screen: "Website" },
      { id: "forms", name: "Inquiries from your website go into your lead list", line: "Whatever your site is built on, new inquiries land in your lead list with what they asked. No digging through email.", price: 1500, days: 1 },
      { id: "traffic", name: "Your website's visitors", line: "How many people visit your site, which pages they read, and where they came from.", price: 750, days: 0.5, monthly: 15, screen: "Analytics" },
      { id: "reviews", name: "A review request when a job is done", line: "When a job is marked done, a review request with your Google link is drafted, ready to send.", price: 1000, days: 0.5 },
      { id: "testimonials", name: "Testimonials, instead of a testimonial app", line: "Collect what customers say about you and show it on your website.", price: 1500, days: 1, screen: "Testimonials" },
      { id: "links", name: "Short links, instead of Bitly", line: "Your own short links for flyers, trucks, and posts, and how many people clicked each one.", price: 750, days: 0.5, screen: "Links" },
    ],
  },
  {
    id: "finance",
    name: "Finance",
    line: "Get paid, and know your numbers without waiting on a bookkeeper or doing it by hand yourself.",
    options: [
      { id: "invoices", name: "Invoices in your HQ", line: "Create and edit invoices from your price book, send them by email as a clean PDF, and see what's paid and what's late. When one goes past due, a polite reminder is drafted for you to send.", price: 3000, days: 2, screen: "Invoices", needs: "pricebook", unlock: "Add invoices above to unlock these" },
      { id: "cards", name: "Online payments through Stripe", line: "A Pay button on every invoice, paid into your own Stripe account, with Stripe's fees taken from each payment. Another payment company is looked at case by case.", price: 1500, days: 1, monthlyNote: "plus Stripe's fees", needs: "invoices", unlock: "Add online payments above to unlock these" },
      { id: "recurring", name: "Recurring billing", line: "Plans, memberships, retainers, and seasons billed on your rules: every month, every year, after every visit, or a season in even payments. You see who's paid up and who's behind.", price: 3500, days: 2, screen: "Recurring Billing", needs: "cards" },
      { id: "feeds", name: "Your bank and card accounts, connected", line: "Every account's balance in one place, updated every day, and everything below reads from it. Works with most US banks and cards; I check yours before we start. The bank-feed service is $1.50 a month, in your name.", price: 1500, days: 1, monthly: 1.5, monthlyNote: "the bank-feed service", screen: "Accounts", unlock: "Add your bank and card accounts above to unlock these" },
      { id: "sorted", name: "Every transaction, sorted", line: "Each charge and deposit sorted into your categories, with a page to fix any it gets wrong.", price: 2500, days: 1.5, screen: "Transactions", needs: "feeds" },
      { id: "pnl", name: "Cash flow and profit and loss", line: "Money in and out by month, your profit and loss, and the printable reports your accountant asks for.", price: 1500, days: 1, screen: "Cash Flow", needs: "feeds" },
      { id: "revenue", name: "Who pays you the most", line: "Revenue by customer: who your best customers are, and how that's changing.", price: 750, days: 0.5, needs: "feeds" },
      { id: "projections", name: "The next 90 days", line: "The lowest point your bank balance is headed for and what's coming due, so nothing catches you short.", price: 1500, days: 1, screen: "Projections", needs: "feeds" },
      { id: "history", name: "Your past years brought in", line: "Old statements or exports brought in, so your numbers don't start the day you go live.", price: 1500, days: 1, max: 3, unit: "year", needs: "feeds" },
    ],
  },
  {
    id: "numbers",
    name: "Numbers",
    line: "Know where the business stands.",
    options: [
      { id: "metrics", name: "Your followers and reviews", line: "Your social followers and Google reviews on one page, so you can see if they're growing.", price: 1500, days: 1, screen: "Metrics" },
      { id: "report", name: "A report for a question you have", line: "Ask something like which jobs make you the most money, and get a page that answers it from your HQ, always up to date.", price: 750, days: 0.5, max: 6, unit: "report", screen: "Reports" },
    ],
  },
  {
    id: "ai",
    name: "AI",
    line: "Work the AI does for you, always for you to check before anything goes out.",
    options: [
      { id: "drafts", name: "AI drafts your email replies", line: "Your inbox is read for you, and a reply is drafted for each email that needs one. You read it, fix it if you want, and send it from your own email.", price: 3500, days: 2, monthly: 10, screen: "Drafts" },
      { id: "automation", name: "Take a weekly chore off your plate", line: "Name something your team does by hand every week, like copying information from one app to another, and it gets done for you. Bigger ones may count as two.", price: 1500, days: 1, max: 6, unit: "automation", screen: "Automations" },
    ],
  },
  {
    id: "company",
    name: "The company",
    line: "Who gets in, and what your HQ connects to.",
    options: [
      { id: "portal", name: "A login for your customers", line: "Customers sign in to see their work and where it stands, and anything waiting on them, like a quote to approve or an invoice to pay.", price: 2500, days: 1.5, screen: "Customer login" },
      { id: "email", name: "Email from your own address", line: "Quotes, invoices, and anything else your HQ sends arrive from you@yourbusiness.com instead of a no-reply address, so when a customer answers, it comes to you.", price: 1000, days: 0.5 },
      { id: "othertool", name: "Replace another tool you pay for", line: "Name it on the call. If it only stores and shows your own information, it's rebuilt inside your HQ and the subscription goes away. Never payments, payroll, or anything that has to be certified.", price: 2500, days: 1.5, max: 3, unit: "tool" },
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

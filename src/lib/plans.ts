// What each plan after the Build includes (Mark, November 23, 2026: everyone starts with the Build, and
// Fractional never includes it). The homepage price table and the Fractional page both read these.
// "Broken" is defined once, here, because Monitoring and Quarterly both promise to fix it and only that.
export const broken = "Broken means it worked before and doesn't now, or it shows a wrong number.";

export const monitoringIncludes = [
  "I watch it: uptime, errors, and your backups, so I usually know something broke before you do",
  "Updates and security patches",
  "Anything that breaks, I fix",
];

export const buildDayIncludes = [
  "You save up a list of what you want next",
  "We build it together, at your place, or over video if you're not nearby",
  "Paid ahead, booked when you're ready",
];

export const quarterlyIncludes = [
  "One build day a month, at your place",
  "Anything broken, fixed within one business day",
  "New ideas go on the list for the next build day",
  "If we can't find a date, I spend the day on the top of your list anyway",
];

export const fractionalIncludes = [
  "One number picked at kickoff and reported every month",
  "A planning call each month to pick what gets built next",
  "Something new built every week: screens, automations, and connections",
  "Your AIOS kept true as the business changes",
  "A monthly report inside your own HQ",
  "Same-day fixes",
  "Your AI lead: what to buy, what to cancel, and what to build next",
];

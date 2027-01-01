// A second copy of the operator prices, on purpose (Mark, November 6, 2026): the same numbers live in
// the markszymanski.co repo at src/lib/pricing.ts. Change both in the same task until the operator
// offers leave markszymanski.co, then this becomes the only copy.
export const pricing = {
  onboardingDay: {
    rate: 3500,
  },
  // Mark, December 8, 2026: $10,000 "for now", the /build-your-hq base; the configurator reads it from here.
  build: {
    rate: 10000,
  },
  // AI Blueprint Day, the other way to start ($3,500, Mark, December 8, 2026; renamed and the credit window moved
  // from 14 to 30 days January 1, 2027). Credited in full against the HQ Build within creditDays, the window Mark
  // holds a start date for (the reason has to be his calendar, never "your business changes").
  blueprintDay: {
    rate: 3500,
    creditDays: 30,
  },
  // The Consulting Call, the last stop for a DIY operator (Mark, December 9, 2026). Kept equal to Szymanski
  // Media's builder hour on purpose: same hour, different audience. The booking type `consulting` holds the charge.
  consulting: {
    rate: 299,
  },
  buildDay: {
    rate: 5000,
  },
  monitoring: {
    monthly: 1000,
  },
  care: {
    small: 500,
    team: 2000,
  },
  website: {
    care: 99,
  },
  fractional: {
    monthly: "8,000",
    earlyMonthly: "4,000",
    earlySpots: 2,
    totalSpots: 6,
    // Past this many people the monthly is quoted on the call (Mark, November 19, 2026): more people is more to build and train.
    teamSize: 50,
    // The $4,000 early rate was retired November 6, 2026 (Mark: flat $6,000). At 0 every early-rate line is hidden.
    earlySpotsLeft: 0,
  },
} as const;

export const usd = (n: number | string) => `$${Number(String(n).replace(/,/g, "")).toLocaleString("en-US")}`;

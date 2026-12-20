/**
 * Enrollment / slot-booking configuration. Edit here — the form, the API and
 * the checkout all read from this file.
 */

/** Slot booking fee in INR. Must match the price of the Dodo product (see README). */
export const BOOKING_FEE_INR = 500;

export const designations = ["Founder", "Owner", "Marketing Manager", "Other"] as const;

export const industries = [
  "Healthcare / Dental / Medical",
  "Restaurant / Cafe / Hospitality",
  "Retail / Fashion",
  "Real Estate",
  "Education",
  "E-commerce",
  "Professional Services",
  "Other",
] as const;

export const experienceOptions = ["Just Started", "Less than 1 year", "1–3 years", "3–5 years", "5+ years"] as const;

export const interestOptions = [
  "Meta Ads (Facebook & Instagram)",
  "Google Ads",
  "Website Development",
  "Search Engine Optimization (SEO)",
  "Social Media Management",
  "AI Automation",
  "Complete Digital Growth Solutions",
] as const;

/** Strategy-call slots. Times are IST (Asia/Kolkata). */
export const slotConfig = {
  timeZone: "Asia/Kolkata",
  /** First bookable day is this many days from today (0 = today). */
  leadDays: 1,
  /** How many days ahead people can book. */
  windowDays: 7,
  /** Weekdays that are closed (0 = Sunday). */
  closedWeekdays: [0] as number[],
  /** Slot start times, 24h "HH:MM". */
  times: ["10:00", "11:30", "13:00", "15:00", "16:30", "18:00"],
  /** Length of the call, for the confirmation copy. */
  minutes: 30,
};

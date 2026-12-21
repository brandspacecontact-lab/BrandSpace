/**
 * Book Slot configuration. Edit here — the form, the API and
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

/** Length of the strategy call, for the form and confirmation copy. The time itself is agreed on WhatsApp after payment. */
export const callMinutes = 30;

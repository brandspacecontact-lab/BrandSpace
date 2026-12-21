/**
 * Book Slot configuration. Edit here — the form, the API and
 * the checkout all read from this file.
 */

/** Onboarding booking amount in INR, collected after the first pitch. Must match the price of the Dodo product (see README). */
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

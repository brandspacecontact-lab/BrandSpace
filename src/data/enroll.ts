/**
 * Book Slot configuration. Edit here — the form, the API and
 * the checkout all read from this file.
 */

/**
 * Slot booking amount in INR, shown on the site. The amount actually charged is
 * the price of the Dodo product (DODO_SLOT_PRODUCT_ID), so keep the two equal.
 * Override with NEXT_PUBLIC_BOOKING_FEE_INR (e.g. a low amount for a live test),
 * then redeploy. Dodo's minimum for a one-time INR payment is about $0.50 (~₹45).
 */
const feeOverride = Number(process.env.NEXT_PUBLIC_BOOKING_FEE_INR);
export const BOOKING_FEE_INR = Number.isFinite(feeOverride) && feeOverride > 0 ? feeOverride : 45;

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

import { NextResponse } from "next/server";
import { site } from "@/data/site";
import { BOOKING_FEE_INR } from "@/data/enroll";
import { describeSlot, enrollSchema, enrollSpamSchema, isBookableSlot } from "@/lib/enroll";
import { MIN_FILL_MS } from "@/lib/contact";
import { createSlotCheckout, dodoConfigured } from "@/lib/dodo";
import { notifyTeam } from "@/lib/notify";

/**
 * Enrollment endpoint: validates the answers, tells the team about the lead,
 * then creates a Dodo hosted-checkout session for the ₹500 slot fee and
 * returns its URL. The booking is only confirmed by the payment webhook.
 */

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 8;
const hits = new Map<string, number[]>();

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

/** Dodo metadata values are strings; keep each comfortably short. */
const cap = (s: string, n = 450) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const spam = enrollSpamSchema.safeParse(body);
  if (!spam.success || Date.now() - spam.data.startedAt < MIN_FILL_MS) {
    return NextResponse.json({ ok: false, error: "Please take a moment to review your answers, then try again." }, { status: 400 });
  }
  if (spam.data.website) return NextResponse.json({ ok: true });

  if (rateLimited(ip)) {
    return NextResponse.json({ ok: false, error: "Too many attempts. Please try again in a few minutes or message us on WhatsApp." }, { status: 429 });
  }

  const parsed = enrollSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0] ?? "form")] ??= issue.message;
    return NextResponse.json({ ok: false, error: "Please check your answers.", fieldErrors }, { status: 422 });
  }
  const d = parsed.data;

  if (!isBookableSlot(d.slot)) {
    return NextResponse.json(
      { ok: false, error: "That slot is no longer available. Please pick another time.", fieldErrors: { slot: "Please pick another time." } },
      { status: 422 },
    );
  }

  const designation = d.designation === "Other" && d.designationOther ? d.designationOther : d.designation;
  const industry = d.industry === "Other" && d.industryOther ? d.industryOther : d.industry;
  const slotText = describeSlot(d.slot);

  const lines = [
    ["Name", d.name],
    ["Business / Brand", d.brand],
    ["Designation", designation],
    ["WhatsApp", d.whatsapp],
    ["Industry", industry],
    ["Operating for", d.experience],
    ["Location", d.location],
    ["Interested in", d.interests.join(", ")],
    ["Requested slot", slotText],
  ] as const;

  if (!dodoConfigured()) {
    if (process.env.NODE_ENV !== "production") {
      console.info("[enroll] Dodo not configured — enrollment received in development:", d);
      return NextResponse.json({ ok: true, dev: true, checkoutUrl: "/enroll/confirmed?status=succeeded&dev=1" });
    }
    console.error("[enroll] Dodo Payments is not configured (DODO_PAYMENTS_API_KEY / DODO_SLOT_PRODUCT_ID).");
    return NextResponse.json(
      { ok: false, error: "Online booking is temporarily unavailable. Please message us on WhatsApp and we’ll book you in." },
      { status: 503 },
    );
  }

  try {
    // Lead alert first: even if the person abandons checkout, the team has the answers.
    await notifyTeam(`New enrollment started — ${d.brand} (${slotText})`, [...lines, ["Status", `Awaiting ₹${BOOKING_FEE_INR} payment`]]).catch((err) =>
      console.error("[enroll] Lead notification failed:", err),
    );

    const session = await createSlotCheckout({
      returnUrl: `${site.url}/enroll/confirmed`,
      metadata: {
        source: "brandspace-enroll",
        name: cap(d.name, 80),
        brand: cap(d.brand, 120),
        designation: cap(designation, 60),
        whatsapp: cap(d.whatsapp, 30),
        industry: cap(industry, 80),
        experience: d.experience,
        location: cap(d.location, 120),
        interests: cap(d.interests.join(", ")),
        slot: d.slot,
      },
    });
    return NextResponse.json({ ok: true, checkoutUrl: session.checkout_url });
  } catch (err) {
    console.error("[enroll] Checkout creation failed:", err);
    return NextResponse.json(
      { ok: false, error: "We couldn’t start the payment. Please try again, or message us on WhatsApp and we’ll book your slot." },
      { status: 502 },
    );
  }
}

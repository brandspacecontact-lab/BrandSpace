import { NextResponse } from "next/server";
import { verifyWebhook } from "@/lib/dodo";
import { notifyTeam } from "@/lib/notify";
import { BOOKING_FEE_INR } from "@/data/enroll";

/**
 * Dodo Payments webhook. Point the dashboard webhook at
 * https://<your-domain>/api/dodo/webhook and subscribe to `payment.succeeded`.
 * A paid slot is announced to the team here, so the booking never depends on
 * the customer returning to the site after paying.
 */

type DodoEvent = {
  type?: string;
  data?: { payment_id?: string; metadata?: Record<string, string>; total_amount?: number; currency?: string };
};

export async function POST(request: Request) {
  const raw = await request.text();
  if (!verifyWebhook(raw, request.headers)) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  let event: DodoEvent;
  try {
    event = JSON.parse(raw) as DodoEvent;
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  if (event.type === "payment.succeeded" && event.data?.metadata?.source === "brandspace-enroll") {
    const m = event.data.metadata;
    try {
      await notifyTeam(`Slot booked & paid — ${m.brand ?? "new lead"}`, [
        ["Status", `Paid ₹${BOOKING_FEE_INR} — message them on WhatsApp to fix the call time`],
        ["Payment ID", event.data.payment_id ?? "—"],
        ["Name", m.name ?? "—"],
        ["Business / Brand", m.brand ?? "—"],
        ["Designation", m.designation ?? "—"],
        ["WhatsApp", m.whatsapp ?? "—"],
        ["Industry", m.industry ?? "—"],
        ["Operating for", m.experience ?? "—"],
        ["Location", m.location ?? "—"],
        ["Interested in", m.interests ?? "—"],
        // Checkouts started before the date/time picker was removed still carry a slot.
        ...(m.slot ? ([["Requested slot", `${m.slot} IST`]] as const) : []),
      ]);
    } catch (err) {
      console.error("[dodo-webhook] Notification failed:", err);
      // 500 so Dodo retries delivery.
      return NextResponse.json({ ok: false }, { status: 500 });
    }
  }

  return NextResponse.json({ ok: true });
}

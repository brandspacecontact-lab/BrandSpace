import { NextResponse } from "next/server";
import { verifyWebhook } from "@/lib/dodo";
import { notifyTeam } from "@/lib/notify";
import { describeSlot } from "@/lib/enroll";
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
      await notifyTeam(`Slot booked & paid — ${m.brand ?? "new lead"} (${m.slot ? describeSlot(m.slot) : "slot n/a"})`, [
        ["Status", `Paid ₹${BOOKING_FEE_INR} — slot confirmed`],
        ["Payment ID", event.data.payment_id ?? "—"],
        ["Name", m.name ?? "—"],
        ["Business / Brand", m.brand ?? "—"],
        ["Designation", m.designation ?? "—"],
        ["WhatsApp", m.whatsapp ?? "—"],
        ["Industry", m.industry ?? "—"],
        ["Operating for", m.experience ?? "—"],
        ["Location", m.location ?? "—"],
        ["Interested in", m.interests ?? "—"],
        ["Slot", m.slot ? describeSlot(m.slot) : "—"],
      ]);
    } catch (err) {
      console.error("[dodo-webhook] Notification failed:", err);
      // 500 so Dodo retries delivery.
      return NextResponse.json({ ok: false }, { status: 500 });
    }
  }

  return NextResponse.json({ ok: true });
}

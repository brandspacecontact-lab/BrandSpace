import { NextResponse } from "next/server";
import { verifyCashfreeWebhook } from "@/lib/cashfree";
import { notifyTeam } from "@/lib/notify";

/**
 * Cashfree payment webhook. Orders set notify_url to this route automatically;
 * you can also add https://<your-domain>/api/cashfree/webhook in the Cashfree
 * dashboard (Developers → Webhooks) for "Payment Success". A paid slot is
 * announced to the team here, so the booking never depends on the customer
 * returning to the site after paying.
 */

type CashfreeEvent = {
  type?: string;
  data?: {
    order?: { order_id?: string; order_amount?: number; order_tags?: Record<string, string> | null };
    payment?: { cf_payment_id?: string | number; payment_status?: string; payment_amount?: number; payment_group?: string };
    customer_details?: { customer_name?: string; customer_phone?: string };
  };
};

export async function POST(request: Request) {
  const raw = await request.text();
  if (!verifyCashfreeWebhook(raw, request.headers)) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  let event: CashfreeEvent;
  try {
    event = JSON.parse(raw) as CashfreeEvent;
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const tags = event.data?.order?.order_tags ?? {};
  if (event.type === "PAYMENT_SUCCESS_WEBHOOK" && tags.source === "brandspace-enroll") {
    const p = event.data?.payment;
    try {
      await notifyTeam(`Slot booked & paid — ${tags.brand ?? "new lead"}`, [
        ["Status", `Paid ₹${p?.payment_amount ?? event.data?.order?.order_amount ?? "?"} via ${p?.payment_group ?? "Cashfree"} — slot reserved, follow up on WhatsApp`],
        ["Order ID", event.data?.order?.order_id ?? "—"],
        ["Cashfree payment ID", String(p?.cf_payment_id ?? "—")],
        ["Name", tags.name ?? "—"],
        ["Business / Brand", tags.brand ?? "—"],
        ["Designation", tags.designation ?? "—"],
        ["WhatsApp", tags.whatsapp ?? "—"],
        ["Industry", tags.industry ?? "—"],
        ["Operating for", tags.experience ?? "—"],
        ["Location", tags.location ?? "—"],
        ["Interested in", tags.interests ?? "—"],
      ]);
    } catch (err) {
      console.error("[cashfree-webhook] Notification failed:", err);
      // 500 so Cashfree retries delivery.
      return NextResponse.json({ ok: false }, { status: 500 });
    }
  }

  return NextResponse.json({ ok: true });
}

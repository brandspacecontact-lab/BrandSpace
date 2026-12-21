import type { Metadata } from "next";
import Link from "next/link";
import { dodoConfigured, getPayment } from "@/lib/dodo";
import { cashfreeConfigured, getCashfreeOrder } from "@/lib/cashfree";
import { whatsappUrl } from "@/lib/whatsapp";
import { ArrowRight, WhatsApp } from "@/components/ui/Icons";

export const metadata: Metadata = {
  title: "Booking status",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ [key: string]: string | string[] | undefined }> };

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/**
 * Cashfree sends people back here with ?order_id=…, Dodo with ?payment_id=…&status=….
 * The query string alone isn't proof of payment, so when the API is
 * configured we confirm the payment server-side before saying "booked".
 */
export default async function ConfirmedPage({ searchParams }: Props) {
  const q = await searchParams;
  const paymentId = first(q.payment_id);
  const orderId = first(q.order_id);
  const claimed = first(q.status);
  const dev = first(q.dev) === "1" && process.env.NODE_ENV !== "production";

  let state: "paid" | "pending" | "failed" = "pending";
  let brand: string | undefined;

  if (dev) {
    state = "paid";
  } else if (orderId && cashfreeConfigured()) {
    try {
      const order = await getCashfreeOrder(orderId);
      brand = order.order_tags?.brand;
      if (order.order_tags?.source === "brandspace-enroll") {
        state = order.order_status === "PAID" ? "paid" : order.order_status === "ACTIVE" ? "pending" : "failed";
      }
    } catch {
      state = "pending";
    }
  } else if (paymentId && dodoConfigured()) {
    try {
      const payment = await getPayment(paymentId);
      brand = payment.metadata?.brand;
      if (payment.metadata?.source === "brandspace-enroll") {
        state = payment.status === "succeeded" ? "paid" : payment.status === "failed" || payment.status === "cancelled" ? "failed" : "pending";
      }
    } catch {
      state = claimed === "failed" ? "failed" : "pending";
    }
  } else if (claimed === "failed") {
    state = "failed";
  }

  const help = whatsappUrl(
    state === "paid"
      ? `Hi BrandSpace, I just reserved my slot${brand ? ` for ${brand}` : ""}. What are the next steps?`
      : "Hi BrandSpace, I need help with my slot booking.",
  );

  return (
    <section className="grid min-h-svh place-items-center bg-paper px-5 pb-20 pt-[calc(var(--header-h)+2rem)] text-ink">
      <div className="mx-auto max-w-lg text-center" role="status" aria-live="polite">
        <span
          className={`mx-auto grid h-16 w-16 place-items-center rounded-full ${state === "paid" ? "bg-green text-ink" : state === "failed" ? "bg-[#b3261e]/15 text-[#b3261e]" : "bg-ink/10 text-ink"}`}
          aria-hidden
        >
          <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            {state === "paid" ? <path d="m5 12.5 4.5 4.5L19 7.5" /> : state === "failed" ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M12 7v5l3 2" />}
          </svg>
        </span>

        <h1 className="font-display-tight mt-8 text-[clamp(2rem,5vw,3.2rem)] font-semibold">
          {state === "paid" ? "You’re in. Your slot is reserved." : state === "failed" ? "Payment didn’t go through." : "We’re confirming your payment."}
        </h1>
        <p className="mt-4 leading-relaxed text-ink/65">
          {state === "paid" && (
            <>
              Your payment is received and your slot with BrandSpace is reserved. Our team will message you on WhatsApp shortly with the next steps.
            </>
          )}
          {state === "failed" && "No money has been taken for this attempt. You can try booking again, or message us and we’ll sort it out."}
          {state === "pending" && "This usually takes a few seconds. If you’ve already paid, you’re all set — our team will message you on WhatsApp with the next steps."}
        </p>

        <div className="mt-10 flex flex-col items-center gap-4">
          <a
            href={help}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-14 items-center gap-3 rounded-full bg-ink pl-6 pr-2 text-[0.8rem] font-semibold uppercase tracking-[0.14em] text-paper transition-colors hover:bg-ink-3"
          >
            Message us on WhatsApp
            <span className="grid h-10 w-10 place-items-center rounded-full bg-green text-ink">
              <WhatsApp size={18} />
            </span>
          </a>
          {state === "failed" ? (
            <Link href="/book-slot" className="inline-flex items-center gap-2 text-sm font-medium text-ink/70 underline-offset-4 hover:text-ink hover:underline">
              Try booking again <ArrowRight size={14} />
            </Link>
          ) : (
            <Link href="/portfolio" className="text-sm font-medium text-ink/60 underline-offset-4 hover:text-ink hover:underline">
              Browse our work while you wait
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { BOOK_SLOT_HREF, site } from "@/data/site";
import { BOOKING_FEE_INR } from "@/data/enroll";
import { breadcrumbSchema, pageMetadata } from "@/lib/seo";
import { whatsappUrl } from "@/lib/whatsapp";
import { JsonLd } from "@/components/seo/JsonLd";
import { LegalPage } from "@/components/ui/LegalPage";

// Template policy — review the terms below (refund window, adjustment against the first invoice)
// and have them checked before relying on them. Keep it in line with what you tell your payment gateway (Cashfree / Dodo).

const REFUND_WINDOW_DAYS = 7;

export const metadata: Metadata = pageMetadata({
  title: "Refund & Cancellation Policy",
  description: `How refunds and cancellations work for the BrandSpace ₹${BOOKING_FEE_INR} slot booking amount and our services.`,
  path: "/refund-policy",
});

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Refund Policy", path: "/refund-policy" },
];

export default function RefundPolicyPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema(crumbs)} />
      <LegalPage crumbs={crumbs} title="Refund & Cancellation Policy" updated="21 December 2026">
        <p>
          This policy explains how refunds and cancellations work when you pay {site.name} online, including the slot
          booking amount on our <Link href={BOOK_SLOT_HREF}>Book Slot</Link> page.
        </p>

        <h2>What the slot booking amount is</h2>
        <p>
          The slot booking amount (currently ₹{BOOKING_FEE_INR}, shown on the Book Slot page before you pay) reserves a
          slot with the {site.name} team so we can start planning your project. It is a one-time payment, not a
          subscription, and you are never charged again automatically.
        </p>

        <h2>Adjusted against your first invoice</h2>
        <p>
          If you go ahead with a project, the slot booking amount is deducted from your first invoice, so you don’t pay
          it twice.
        </p>

        <h2>Refunds</h2>
        <ul>
          <li>
            You can ask for a <strong>full refund</strong> of the slot booking amount within{" "}
            <strong>{REFUND_WINDOW_DAYS} days</strong> of paying, as long as we haven’t started work on your project.
          </li>
          <li>Once work has started, the slot booking amount is non-refundable.</li>
          <li>
            If we can’t take on your project for any reason, we refund the slot booking amount in full.
          </li>
          <li>If you were charged twice or charged by mistake, we refund the extra payment in full.</li>
        </ul>

        <h2>How to request a refund or cancel</h2>
        <p>
          Email <a href={`mailto:${site.email}`}>{site.email}</a> or{" "}
          <a href={whatsappUrl("Hi BrandSpace, I’d like to request a refund for my slot booking.")} target="_blank" rel="noopener noreferrer">
            message us on WhatsApp
          </a>{" "}
          ({site.phone.display}) with your name, business name and the payment ID from your receipt. We reply within 2
          business days.
        </p>

        <h2>When you’ll get your money back</h2>
        <p>
          Approved refunds go back to the original payment method (UPI, card or other) through our payment partner
          (Cashfree Payments or Dodo Payments). Banks usually show the refund within 5–10 business days.
        </p>

        <h2>Project work and retainers</h2>
        <p>
          Fees, cancellation and refunds for project work, monthly services and ad budgets are set out in the written
          proposal or agreement for that engagement. Where that agreement says something different, it applies instead of
          this page.
        </p>

        <h2>Contact</h2>
        <p>
          Questions about this policy? Email <a href={`mailto:${site.email}`}>{site.email}</a>. See also our{" "}
          <Link href="/terms">Terms of Use</Link> and <Link href="/privacy-policy">Privacy Policy</Link>.
        </p>
      </LegalPage>
    </>
  );
}

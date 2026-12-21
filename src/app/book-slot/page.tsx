import type { Metadata } from "next";
import Link from "next/link";
import { BOOKING_FEE_INR } from "@/data/enroll";
import { EnrollForm } from "@/components/enroll/EnrollForm";
import { Check } from "@/components/ui/Icons";

// Linked from every page (navbar + floating "Book Slot" button), so it's indexable.
export const metadata: Metadata = {
  title: "Book Your Slot",
  description: "Reserve your slot with BrandSpace in about a minute. Secure payment, and our team gets in touch on WhatsApp right after.",
  alternates: { canonical: "/book-slot" },
};

export default function BookSlotPage() {
  return (
    <section className="relative min-h-svh bg-paper pb-24 pt-[calc(var(--header-h)+2.5rem)] text-ink sm:pt-[calc(var(--header-h)+4rem)]">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[28rem] bg-[radial-gradient(60%_80%_at_50%_0%,rgb(91_209_123/0.16),transparent)]" />
      <div className="container-bs relative">
        <div className="mx-auto max-w-2xl">
          <p className="eyebrow flex items-center gap-3 text-ink/60">
            <span className="h-[7px] w-[7px] rounded-full bg-green" aria-hidden />
            Book a slot with BrandSpace
          </p>
          <h1 className="font-display-tight mt-5 text-[clamp(2.4rem,6vw,4.2rem)] font-semibold">
            Reserve your <span className="font-serif font-normal italic text-green-deep">growth slot.</span>
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-ink/65">
            You’ve seen what we can do for your business. Answer three quick questions and secure your slot for ₹{BOOKING_FEE_INR} — our team gets to work as soon as it’s done.
          </p>

          <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-[0.9rem] text-ink/70">
            {["Takes about a minute", "Secure payment", "Your details stay private"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <Check size={16} className="text-green-deep" />
                {t}
              </li>
            ))}
          </ul>

          <div className="mt-8 rounded-[18px] border border-ink/10 bg-white/70 p-5 shadow-[0_30px_80px_-40px_rgba(13,42,23,0.35)] backdrop-blur sm:p-9">
            <EnrollForm />
          </div>
          <p className="mt-6 text-center text-sm text-ink/55">Payments are processed securely by our RBI-compliant payment partner — BrandSpace never sees your card or UPI details. Your answers are used only to prepare for your project. See our{" "}
            <Link href="/refund-policy" className="underline underline-offset-2 hover:text-ink">Refund Policy</Link>.
          </p>
        </div>
      </div>
    </section>
  );
}

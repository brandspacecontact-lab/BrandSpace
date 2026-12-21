import type { Metadata } from "next";
import { BOOKING_FEE_INR } from "@/data/enroll";
import { EnrollForm } from "@/components/enroll/EnrollForm";

// Linked from every page (navbar + floating "Book Slot" button), so it's indexable.
export const metadata: Metadata = {
  title: "Book Your Slot — Client Onboarding",
  description: "Answer a few quick questions and pay the booking amount to reserve your slot as a BrandSpace client.",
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
            Book your slot as a <span className="font-serif font-normal italic text-green-deep">BrandSpace client.</span>
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-ink/65">
            Three quick steps, about a minute. The ₹{BOOKING_FEE_INR} booking amount reserves your slot and starts your onboarding with our team.
          </p>

          <div className="mt-10 rounded-[18px] border border-ink/10 bg-white/70 p-5 shadow-[0_30px_80px_-40px_rgba(13,42,23,0.35)] backdrop-blur sm:p-9">
            <EnrollForm />
          </div>
          <p className="mt-6 text-center text-sm text-ink/55">Payments are processed securely by Dodo Payments. Your details are used only to onboard you as a client.</p>
        </div>
      </div>
    </section>
  );
}

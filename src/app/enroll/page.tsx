import type { Metadata } from "next";
import { BOOKING_FEE_INR } from "@/data/enroll";
import { EnrollForm } from "@/components/enroll/EnrollForm";

// Shared directly with prospects after a pitch — keep it out of search results.
export const metadata: Metadata = {
  title: "Enroll & Book Your Strategy Slot",
  description: "Answer a few quick questions and book your BrandSpace strategy call.",
  alternates: { canonical: "/enroll" },
  robots: { index: false, follow: false },
};

export default function EnrollPage() {
  return (
    <section className="relative min-h-svh bg-paper pb-24 pt-[calc(var(--header-h)+2.5rem)] text-ink sm:pt-[calc(var(--header-h)+4rem)]">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[28rem] bg-[radial-gradient(60%_80%_at_50%_0%,rgb(91_209_123/0.16),transparent)]" />
      <div className="container-bs relative">
        <div className="mx-auto max-w-2xl">
          <p className="eyebrow flex items-center gap-3 text-ink/60">
            <span className="h-[7px] w-[7px] rounded-full bg-green" aria-hidden />
            Enroll with BrandSpace
          </p>
          <h1 className="font-display-tight mt-5 text-[clamp(2.4rem,6vw,4.2rem)] font-semibold">
            Let’s book your <span className="font-serif font-normal italic text-green-deep">growth call.</span>
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-ink/65">
            Four quick taps, about a minute. Then pick a time that suits you — a ₹{BOOKING_FEE_INR} slot fee reserves it.
          </p>

          <div className="mt-10 rounded-[18px] border border-ink/10 bg-white/70 p-5 shadow-[0_30px_80px_-40px_rgba(13,42,23,0.35)] backdrop-blur sm:p-9">
            <EnrollForm />
          </div>
          <p className="mt-6 text-center text-sm text-ink/55">Payments are processed securely by Dodo Payments. Your details are used only to prepare for our call.</p>
        </div>
      </div>
    </section>
  );
}

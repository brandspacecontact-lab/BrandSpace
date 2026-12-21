"use client";

import { useRef, useState } from "react";
import { BOOKING_FEE_INR, designations, experienceOptions, industries, interestOptions } from "@/data/enroll";
import { enrollSchema } from "@/lib/enroll";
import { whatsappUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";
import { ArrowRight, Check } from "@/components/ui/Icons";

type CashfreeSdk = { checkout: (opts: { paymentSessionId: string; redirectTarget?: string }) => Promise<{ error?: { message?: string } } | undefined> };
declare global {
  interface Window {
    Cashfree?: (opts: { mode: "sandbox" | "production" }) => CashfreeSdk;
  }
}

/** Loads Cashfree's checkout SDK on demand (only when someone actually pays). */
function loadCashfree(): Promise<NonNullable<Window["Cashfree"]>> {
  if (window.Cashfree) return Promise.resolve(window.Cashfree);
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://sdk.cashfree.com/js/v3/cashfree.js";
    s.async = true;
    s.onload = () => (window.Cashfree ? resolve(window.Cashfree) : reject(new Error("Cashfree SDK missing")));
    s.onerror = () => reject(new Error("Cashfree SDK failed to load"));
    document.head.appendChild(s);
  });
}

type Values = {
  name: string;
  brand: string;
  designation: string;
  designationOther: string;
  whatsapp: string;
  industry: string;
  industryOther: string;
  experience: string;
  location: string;
  interests: string[];
};

const initial: Values = {
  name: "",
  brand: "",
  designation: "",
  designationOther: "",
  whatsapp: "",
  industry: "",
  industryOther: "",
  experience: "",
  location: "",
  interests: [],
};

const STEPS = [
  { title: "About you", fields: ["name", "brand", "designation", "whatsapp"] },
  { title: "Your business", fields: ["industry", "experience", "location"] },
  { title: "What you need", fields: ["interests"] },
] as const;

type Key = keyof Values;

function validate(values: Values) {
  const res = enrollSchema.safeParse(values);
  if (res.success) return {} as Partial<Record<Key, string>>;
  const errs: Partial<Record<Key, string>> = {};
  for (const issue of res.error.issues) errs[issue.path[0] as Key] ??= issue.message;
  return errs;
}

const input =
  "w-full rounded-[10px] border border-ink/15 bg-white px-4 py-3.5 text-[1rem] text-ink outline-none transition-[border-color,box-shadow] placeholder:text-ink/45 hover:border-ink/35 focus:border-ink focus:shadow-[0_0_0_3px_rgba(91,209,123,0.35)]";
const label = "mb-2 block text-[0.85rem] font-medium text-ink/80";

function Chip({ selected, onClick, children, multi }: { selected: boolean; onClick: () => void; children: React.ReactNode; multi?: boolean }) {
  return (
    <button
      type="button"
      role={multi ? "checkbox" : "radio"}
      aria-checked={selected}
      onClick={onClick}
      className={cn(
        "min-h-11 rounded-full border px-4 py-2 text-left text-[0.92rem] font-medium transition-colors",
        selected ? "border-ink bg-ink text-paper" : "border-ink/15 bg-white text-ink/80 hover:border-ink/40",
      )}
    >
      {children}
    </button>
  );
}

export function EnrollForm() {
  const [values, setValues] = useState<Values>(initial);
  const [step, setStep] = useState(0);
  const [showErrors, setShowErrors] = useState(false);
  const [serverErrors, setServerErrors] = useState<Partial<Record<Key, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [startedAt] = useState(() => Date.now());
  const topRef = useRef<HTMLDivElement>(null);

  const errors = { ...validate(values), ...serverErrors };
  const set = <K extends Key>(k: K, v: Values[K]) => {
    setValues((p) => ({ ...p, [k]: v }));
    setServerErrors((p) => ({ ...p, [k]: undefined }));
  };
  const err = (k: Key) => (showErrors && errors[k] ? <p className="mt-2 text-[0.82rem] text-[#b3261e]">{errors[k]}</p> : null);

  const stepOk = (i: number) => STEPS[i]!.fields.every((f) => !errors[f as Key]);

  const go = (i: number) => {
    setStep(i);
    setShowErrors(false);
    setMessage("");
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const next = () => {
    if (!stepOk(step)) {
      setShowErrors(true);
      return;
    }
    go(step + 1);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step < STEPS.length - 1) return next();
    const errs = validate(values);
    if (Object.keys(errs).length) {
      const bad = STEPS.findIndex((s) => s.fields.some((f) => errs[f as Key]));
      if (bad >= 0 && bad !== step) go(bad);
      setShowErrors(true);
      return;
    }
    setSubmitting(true);
    setMessage("");
    try {
      const res = await fetch("/api/book-slot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, website: "", startedAt }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        checkoutUrl?: string;
        provider?: string;
        mode?: "sandbox" | "production";
        paymentSessionId?: string;
        error?: string;
        fieldErrors?: Record<string, string>;
      };
      if (res.ok && data.ok && data.provider === "cashfree" && data.paymentSessionId) {
        try {
          const Cashfree = await loadCashfree();
          const result = await Cashfree({ mode: data.mode ?? "production" }).checkout({ paymentSessionId: data.paymentSessionId, redirectTarget: "_self" });
          if (result?.error) throw new Error(result.error.message);
          return; // the browser is moving to Cashfree's checkout
        } catch {
          setMessage("We couldn’t open the secure payment page. Please try again, or message us on WhatsApp.");
          setSubmitting(false);
          return;
        }
      }
      if (res.ok && data.ok && data.checkoutUrl) {
        window.location.assign(data.checkoutUrl);
        return; // keep the button busy while the browser navigates
      }
      setServerErrors((data.fieldErrors as Partial<Record<Key, string>>) ?? {});
      setShowErrors(true);
      setMessage(data.error ?? "Something went wrong. Please try again.");
    } catch {
      setMessage("We couldn’t reach the server. Check your connection and try again.");
    }
    setSubmitting(false);
  };

  const last = step === STEPS.length - 1;
  const helpUrl = whatsappUrl("Hi BrandSpace, I’d like to reserve my slot but need a hand.");

  return (
    <div ref={topRef} className="scroll-mt-28">
      {/* Progress */}
      <div className="mb-8">
        <div className="mb-3 flex items-baseline justify-between text-[0.78rem] font-medium uppercase tracking-[0.16em] text-ink/60">
          <span>
            Step {step + 1} of {STEPS.length}
          </span>
          <span className="text-ink">{STEPS[step]!.title}</span>
        </div>
        <div className="flex gap-1.5" aria-hidden>
          {STEPS.map((s, i) => (
            <span key={s.title} className={cn("h-1 flex-1 rounded-full transition-colors duration-500", i <= step ? "bg-green-deep" : "bg-ink/10")} />
          ))}
        </div>
      </div>

      <form onSubmit={submit} noValidate className="space-y-7">
        {/* Honeypot */}
        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />

        {step === 0 && (
          <>
            <div>
              <label htmlFor="name" className={label}>Full name</label>
              <input id="name" autoComplete="name" value={values.name} onChange={(e) => set("name", e.target.value)} className={input} placeholder="Your full name" />
              {err("name")}
            </div>
            <div>
              <label htmlFor="brand" className={label}>Business / brand name</label>
              <input id="brand" autoComplete="organization" value={values.brand} onChange={(e) => set("brand", e.target.value)} className={input} placeholder="Your business or brand name" />
              {err("brand")}
            </div>
            <fieldset>
              <legend className={label}>Your designation</legend>
              <div role="radiogroup" className="flex flex-wrap gap-2">
                {designations.map((d) => (
                  <Chip key={d} selected={values.designation === d} onClick={() => set("designation", d)}>
                    {d}
                  </Chip>
                ))}
              </div>
              {values.designation === "Other" && (
                <input aria-label="Your designation" value={values.designationOther} onChange={(e) => set("designationOther", e.target.value)} className={cn(input, "mt-3")} placeholder="Your role" />
              )}
              {err("designation")}
            </fieldset>
            <div>
              <label htmlFor="whatsapp" className={label}>WhatsApp number</label>
              <input id="whatsapp" type="tel" inputMode="tel" autoComplete="tel" value={values.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} className={input} placeholder="Your WhatsApp number, with country code" />
              {err("whatsapp")}
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <fieldset>
              <legend className={label}>What industry is your business in?</legend>
              <div role="radiogroup" className="flex flex-wrap gap-2">
                {industries.map((d) => (
                  <Chip key={d} selected={values.industry === d} onClick={() => set("industry", d)}>
                    {d}
                  </Chip>
                ))}
              </div>
              {values.industry === "Other" && (
                <input aria-label="Your industry" value={values.industryOther} onChange={(e) => set("industryOther", e.target.value)} className={cn(input, "mt-3")} placeholder="Your industry" />
              )}
              {err("industry")}
            </fieldset>
            <fieldset>
              <legend className={label}>How long has your business been operating?</legend>
              <div role="radiogroup" className="flex flex-wrap gap-2">
                {experienceOptions.map((d) => (
                  <Chip key={d} selected={values.experience === d} onClick={() => set("experience", d)}>
                    {d}
                  </Chip>
                ))}
              </div>
              {err("experience")}
            </fieldset>
            <div>
              <label htmlFor="location" className={label}>Where is your business located?</label>
              <input id="location" autoComplete="address-level2" value={values.location} onChange={(e) => set("location", e.target.value)} className={input} placeholder="City, Country" />
              {err("location")}
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <fieldset>
              <legend className={label}>Which services are you interested in? <span className="text-ink/50">(pick any)</span></legend>
              <div role="group" className="flex flex-wrap gap-2">
                {interestOptions.map((d) => {
                  const on = values.interests.includes(d);
                  return (
                    <Chip key={d} multi selected={on} onClick={() => set("interests", on ? values.interests.filter((x) => x !== d) : [...values.interests, d])}>
                      {d}
                    </Chip>
                  );
                })}
              </div>
              {err("interests")}
            </fieldset>

            <div className="rounded-[14px] border border-green-deep/20 bg-green/[0.08] p-5 text-[0.92rem] leading-relaxed text-ink/80">
              <p className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <span className="font-semibold text-ink">Your growth slot{values.brand ? ` · ${values.brand}` : ""}</span>
                <span className="font-display text-xl font-semibold text-ink">₹{BOOKING_FEE_INR}</span>
              </p>
              <ul className="mt-3 space-y-2">
                {[
                  "Locks in your slot with the BrandSpace team",
                  "Our team messages you on WhatsApp right after you pay",
                  "Secure checkout — UPI, cards and netbanking accepted",
                ].map((t) => (
                  <li key={t} className="flex gap-2.5">
                    <Check size={18} className="mt-0.5 shrink-0 text-green-deep" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}

        {message && (
          <div role="alert" className="rounded-[10px] border border-[#b3261e]/30 bg-[#b3261e]/[0.06] p-4 text-[0.92rem] text-[#8c1d18]">
            {message}{" "}
            <a href={helpUrl} target="_blank" rel="noopener noreferrer" className="underline">
              Reserve on WhatsApp instead
            </a>
          </div>
        )}

        <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:items-center">
          {step > 0 && (
            <button type="button" onClick={() => go(step - 1)} disabled={submitting} className="h-14 w-full rounded-full border border-ink/20 px-6 sm:w-auto text-[0.82rem] font-semibold uppercase tracking-[0.14em] text-ink transition-colors hover:border-ink/60 disabled:opacity-50">
              Back
            </button>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="group inline-flex h-14 w-full items-center justify-between whitespace-nowrap rounded-full bg-ink pl-5 pr-2 text-[0.78rem] sm:pl-7 sm:text-[0.82rem] font-semibold uppercase tracking-[0.14em] text-paper transition-colors hover:bg-ink-3 disabled:opacity-60 sm:w-auto sm:min-w-72"
          >
            {submitting ? "Opening secure payment…" : last ? `Reserve my slot · ₹${BOOKING_FEE_INR}` : "Continue"}
            <span className="ml-5 grid h-10 w-10 place-items-center rounded-full bg-green text-ink">
              <ArrowRight size={17} />
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}

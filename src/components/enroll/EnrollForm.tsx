"use client";

import { useEffect, useRef, useState } from "react";
import { BOOKING_FEE_INR, designations, experienceOptions, industries, interestOptions, slotConfig } from "@/data/enroll";
import { buildSlotDays, describeSlot, enrollSchema, type SlotDay } from "@/lib/enroll";
import { whatsappUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";
import { ArrowRight } from "@/components/ui/Icons";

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
  slot: string;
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
  slot: "",
};

const STEPS = [
  { title: "About you", fields: ["name", "brand", "designation", "whatsapp"] },
  { title: "Your business", fields: ["industry", "experience", "location"] },
  { title: "What you need", fields: ["interests"] },
  { title: "Pick a slot", fields: ["slot"] },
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
  const [days, setDays] = useState<SlotDay[]>([]);
  const [activeDate, setActiveDate] = useState("");
  const [startedAt] = useState(() => Date.now());
  const topRef = useRef<HTMLDivElement>(null);

  // Slots depend on "now", so they're computed on the client only.
  useEffect(() => {
    const d = buildSlotDays();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- time-dependent, must not be rendered on the server
    setDays(d);
    setActiveDate(d.find((x) => x.times.some((t) => !t.disabled))?.date ?? d[0]?.date ?? "");
  }, []);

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
      const res = await fetch("/api/enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, website: "", startedAt }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; checkoutUrl?: string; error?: string; fieldErrors?: Record<string, string> };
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

  const day = days.find((d) => d.date === activeDate);
  const last = step === STEPS.length - 1;
  const helpUrl = whatsappUrl("Hi BrandSpace, I need help booking my strategy slot.");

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
              <input id="brand" autoComplete="organization" value={values.brand} onChange={(e) => set("brand", e.target.value)} className={input} placeholder="e.g. Lotus Dental Care" />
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
              <input id="whatsapp" type="tel" inputMode="tel" autoComplete="tel" value={values.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} className={input} placeholder="+91 98765 43210" />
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
              <input id="location" autoComplete="address-level2" value={values.location} onChange={(e) => set("location", e.target.value)} className={input} placeholder="City, State" />
              {err("location")}
            </div>
          </>
        )}

        {step === 2 && (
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
        )}

        {step === 3 && (
          <div>
            <p className="text-[0.95rem] leading-relaxed text-ink/70">
              Choose a {slotConfig.minutes}-minute strategy call with the BrandSpace team. Times are in IST. The ₹{BOOKING_FEE_INR} slot fee secures your time.
            </p>

            {days.length === 0 ? (
              <p className="mt-6 text-ink/60">Loading available slots…</p>
            ) : (
              <>
                <div role="radiogroup" aria-label="Choose a day" className="-mx-1 mt-6 flex gap-2 overflow-x-auto px-1 pb-2">
                  {days.map((d) => {
                    const on = d.date === activeDate;
                    return (
                      <button
                        key={d.date}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        onClick={() => setActiveDate(d.date)}
                        className={cn(
                          "shrink-0 rounded-[12px] border px-4 py-2.5 text-center transition-colors",
                          on ? "border-ink bg-ink text-paper" : "border-ink/15 bg-white text-ink hover:border-ink/40",
                        )}
                      >
                        <span className="block text-[0.7rem] font-medium uppercase tracking-[0.14em] opacity-70">{d.weekday}</span>
                        <span className="block text-[0.95rem] font-semibold">{d.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div role="radiogroup" aria-label="Choose a time" className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {day?.times.map((t) => {
                    const on = values.slot === t.value;
                    return (
                      <button
                        key={t.value}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        disabled={t.disabled}
                        onClick={() => set("slot", t.value)}
                        className={cn(
                          "min-h-12 rounded-[10px] border px-3 py-2 text-[0.95rem] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-35",
                          on ? "border-green-deep bg-green-deep text-white" : "border-ink/15 bg-white text-ink hover:border-ink/40",
                        )}
                      >
                        {t.label}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
            {err("slot")}

            {values.slot && (
              <div className="mt-6 rounded-[12px] bg-ink/[0.04] p-4 text-[0.92rem] text-ink/75">
                <p>
                  <span className="font-semibold text-ink">{describeSlot(values.slot)}</span> · {values.brand || "your business"}
                </p>
                <p className="mt-1">You’ll pay ₹{BOOKING_FEE_INR} on the next screen via Dodo Payments (UPI, cards, netbanking).</p>
              </div>
            )}
          </div>
        )}

        {message && (
          <div role="alert" className="rounded-[10px] border border-[#b3261e]/30 bg-[#b3261e]/[0.06] p-4 text-[0.92rem] text-[#8c1d18]">
            {message}{" "}
            <a href={helpUrl} target="_blank" rel="noopener noreferrer" className="underline">
              Book on WhatsApp instead
            </a>
          </div>
        )}

        <div className="flex items-center gap-3 pt-1">
          {step > 0 && (
            <button type="button" onClick={() => go(step - 1)} disabled={submitting} className="h-14 rounded-full border border-ink/20 px-6 text-[0.82rem] font-semibold uppercase tracking-[0.14em] text-ink transition-colors hover:border-ink/60 disabled:opacity-50">
              Back
            </button>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="group inline-flex h-14 flex-1 items-center justify-between rounded-full bg-ink pl-7 pr-2 text-[0.82rem] font-semibold uppercase tracking-[0.14em] text-paper transition-colors hover:bg-ink-3 disabled:opacity-60 sm:flex-none sm:min-w-72"
          >
            {submitting ? "Opening payment…" : last ? `Pay ₹${BOOKING_FEE_INR} & book slot` : "Continue"}
            <span className="ml-5 grid h-10 w-10 place-items-center rounded-full bg-green text-ink">
              <ArrowRight size={17} />
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}

import { z } from "zod";
import {
  designations,
  experienceOptions,
  industries,
  interestOptions,
  slotConfig,
} from "@/data/enroll";

/** Shared (client + server) enrollment schema and slot helpers. */

const waRe = /^[+]?[\d\s()-]{7,20}$/;

export const enrollSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(80),
  brand: z.string().trim().min(2, "Please enter your business or brand name.").max(120),
  designation: z.enum(designations, { message: "Please pick your designation." }),
  designationOther: z.string().trim().max(60).optional().default(""),
  whatsapp: z.string().trim().regex(waRe, "Enter a valid WhatsApp number."),
  industry: z.enum(industries, { message: "Please pick your industry." }),
  industryOther: z.string().trim().max(80).optional().default(""),
  experience: z.enum(experienceOptions, { message: "Please pick one." }),
  location: z.string().trim().min(2, "Please tell us where you’re based.").max(120),
  interests: z.array(z.enum(interestOptions)).min(1, "Pick at least one service.").max(interestOptions.length),
  /** Slot start, "YYYY-MM-DD HH:mm" in IST. */
  slot: z.string().regex(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/, "Please choose a slot."),
});

export type EnrollInput = z.infer<typeof enrollSchema>;

export const enrollSpamSchema = z.object({
  website: z.string().max(0).optional().default(""),
  startedAt: z.number().int().positive(),
});

/* ---------------------------------------------------------------- */
/* Slots — all arithmetic is done on IST wall-clock values           */
/* ---------------------------------------------------------------- */

const IST_OFFSET_MIN = 330;

/** Current "IST wall clock" as a Date whose UTC fields hold the IST values. */
function istNow(now = Date.now()) {
  return new Date(now + IST_OFFSET_MIN * 60_000);
}

const p2 = (n: number) => String(n).padStart(2, "0");

export type SlotDay = { date: string; label: string; weekday: string; times: { value: string; label: string; disabled: boolean }[] };

function formatTime(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number) as [number, number];
  const suffix = h >= 12 ? "PM" : "AM";
  return `${h % 12 || 12}:${p2(m)} ${suffix}`;
}

/** Bookable days with their times. Past / too-soon times are disabled. */
export function buildSlotDays(now = Date.now()): SlotDay[] {
  const today = istNow(now);
  const days: SlotDay[] = [];
  const minLead = 60 * 60_000; // never sell a slot starting within the hour
  for (let i = slotConfig.leadDays; days.length < slotConfig.windowDays && i < slotConfig.leadDays + 21; i++) {
    const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() + i));
    if (slotConfig.closedWeekdays.includes(d.getUTCDay())) continue;
    const date = `${d.getUTCFullYear()}-${p2(d.getUTCMonth() + 1)}-${p2(d.getUTCDate())}`;
    days.push({
      date,
      weekday: d.toLocaleDateString("en-IN", { weekday: "short", timeZone: "UTC" }),
      label: d.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" }),
      times: slotConfig.times.map((t) => ({
        value: `${date} ${t}`,
        label: formatTime(t),
        disabled: slotStartMs(`${date} ${t}`) - now < minLead,
      })),
    });
  }
  return days;
}

/** UTC epoch ms of an IST "YYYY-MM-DD HH:mm" slot. */
export function slotStartMs(slot: string) {
  const [date, time] = slot.split(" ") as [string, string];
  const [y, mo, d] = date.split("-").map(Number) as [number, number, number];
  const [h, mi] = time.split(":").map(Number) as [number, number];
  return Date.UTC(y, mo - 1, d, h, mi) - IST_OFFSET_MIN * 60_000;
}

/** True when the slot is one we actually offer and is still in the future. */
export function isBookableSlot(slot: string, now = Date.now()) {
  return buildSlotDays(now).some((d) => d.times.some((t) => t.value === slot && !t.disabled));
}

/** "Tue, 23 Dec · 3:00 PM IST" */
export function describeSlot(slot: string) {
  const [date, time] = slot.split(" ") as [string, string];
  const [y, mo, d] = date.split("-").map(Number) as [number, number, number];
  const day = new Date(Date.UTC(y, mo - 1, d)).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
  return `${day} · ${formatTime(time)} IST`;
}

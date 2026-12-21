import { z } from "zod";
import { designations, experienceOptions, industries, interestOptions } from "@/data/enroll";

/** Shared (client + server) booking-form schema. */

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
});

export type EnrollInput = z.infer<typeof enrollSchema>;

export const enrollSpamSchema = z.object({
  website: z.string().max(0).optional().default(""),
  startedAt: z.number().int().positive(),
});

import { z } from "zod";

/** Shared by the /start form (client) and its Server Action (server). */

export const SITE_TYPES = ["Business", "Portfolio", "Online store", "Web app", "Landing page", "Not sure"] as const;
export const BUDGETS = ["Under $1k", "$1k – $3k", "$3k – $6k", "$6k – $10k", "$10k+", "Not sure yet"] as const;
export const TIMELINES = ["ASAP", "1 month", "2–3 months", "Flexible"] as const;

export const DETAILS_MIN = 20;
export const DETAILS_MAX = 2000;
export const MAX_LINKS = 3;

const httpUrl = z
  .string()
  .trim()
  .max(300, "Keep links under 300 characters.")
  .refine((v) => {
    try {
      const u = new URL(v);
      return (u.protocol === "http:" || u.protocol === "https:") && u.hostname.includes(".");
    } catch {
      return false;
    }
  }, "Enter a full web address, like https://example.com");

export const stepYouSchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(100, "Keep your name under 100 characters."),
  email: z
    .string()
    .trim()
    .min(1, "Enter your email so we can reply.")
    .max(254, "That email is too long.")
    .pipe(z.email("Enter a valid email, like name@example.com")),
});

export const stepProjectSchema = z.object({
  siteType: z.enum(SITE_TYPES, { error: "Choose the type of site." }),
  features: z.array(z.uuid()).max(30),
  budget: z.enum(BUDGETS, { error: "Choose a budget range." }),
  timeline: z.enum(TIMELINES, { error: "Choose a timeline." }),
});

export const stepDetailsSchema = z.object({
  referenceLinks: z
    .array(z.string())
    .max(MAX_LINKS)
    .transform((links) => links.map((l) => l.trim()).filter(Boolean))
    .pipe(z.array(httpUrl).max(MAX_LINKS)),
  details: z
    .string()
    .trim()
    .min(DETAILS_MIN, `Tell us a bit more: at least ${DETAILS_MIN} characters.`)
    .max(DETAILS_MAX, `Keep it under ${DETAILS_MAX} characters.`),
});

export const inquirySchema = stepYouSchema.extend(stepProjectSchema.shape).extend(stepDetailsSchema.shape);

export type InquiryInput = z.input<typeof inquirySchema>;
export type Inquiry = z.output<typeof inquirySchema>;
export type FieldErrors = Partial<Record<keyof InquiryInput, string>>;

export const STEPS = [
  { id: "you", title: "You", schema: stepYouSchema, fields: ["name", "email"] },
  { id: "project", title: "Project", schema: stepProjectSchema, fields: ["siteType", "features", "budget", "timeline"] },
  { id: "details", title: "Details", schema: stepDetailsSchema, fields: ["referenceLinks", "details"] },
  { id: "review", title: "Review", schema: null, fields: [] },
] as const;

/** Flattens zod issues to { field: firstMessage }. Errors inside referenceLinks map to the links field. */
export function toFieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path[0] as keyof InquiryInput | undefined;
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}

export type SubmitResult =
  | { ok: true }
  | { ok: false; fieldErrors?: FieldErrors; formError?: string };

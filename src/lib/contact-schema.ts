import { z } from "zod";

export const projectTypes = [
  "Website Development",
  "E-Commerce",
  "Web Application",
  "UI/UX Design",
  "Branding",
  "Other",
] as const;

export const budgetRanges = [
  "Under ₹1,00,000",
  "₹1,00,000 – ₹3,00,000",
  "₹3,00,000 – ₹7,50,000",
  "₹7,50,000+",
  "Not sure yet",
] as const;

export const contactMethods = ["Email", "Phone", "WhatsApp", "Video call"] as const;

/** Minimum time (ms) a human needs to fill the form — faster is treated as a bot. */
export const MIN_FILL_TIME_MS = 2500;

/** Fields the visitor fills in. Shared by the client form and the API route. */
export const contactSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name.").max(120, "That name is a little long."),
  email: z.email("Please enter a valid email address.").trim().max(200),
  company: z.string().trim().max(160, "Please shorten the company name.").optional().or(z.literal("")),
  projectType: z.enum(projectTypes, { error: "Please choose a project type." }),
  budget: z.enum(budgetRanges, { error: "Please choose an estimated budget." }),
  description: z
    .string()
    .trim()
    .min(20, "Please tell us a little more — at least 20 characters.")
    .max(5000, "Please keep the description under 5,000 characters."),
  contactMethod: z.enum(contactMethods, { error: "Please choose how we should contact you." }),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
});

/** Anti-spam fields, never shown to humans. */
export const spamGuardSchema = z.object({
  /** Honeypot: must stay empty */
  website: z.string().max(0).optional().or(z.literal("")),
  /** Epoch ms when the form was rendered */
  startedAt: z.number().int().positive(),
});

const needsPhone = (d: { contactMethod: string; phone?: string }) =>
  !["Phone", "WhatsApp"].includes(d.contactMethod) || Boolean(d.phone && d.phone.replace(/\D/g, "").length >= 7);
const phoneIssue = { path: ["phone"], message: "Please add a phone number so we can reach you." };

/** Client-side form schema (visible fields + cross-field rule). */
export const contactFormSchema = contactSchema.refine(needsPhone, phoneIssue);

/** Server-side request schema (visible fields + spam guards + cross-field rule). */
export const contactRequestSchema = contactSchema.extend(spamGuardSchema.shape).refine(needsPhone, phoneIssue);

export type ContactInput = z.infer<typeof contactSchema>;
export type ContactRequest = z.infer<typeof contactRequestSchema>;

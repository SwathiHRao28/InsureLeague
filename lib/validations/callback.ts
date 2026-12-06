import { z } from "zod";

// Indian mobile number: optional +91, then a 10-digit number starting 6-9.
const phoneRegex = /^(\+91[-\s]?)?[6-9]\d{9}$/;

// Today's date as YYYY-MM-DD in the visitor's own timezone (used for the date picker's minimum).
export function localDateString(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// The earliest date that is still "today" somewhere in the world (UTC-12). The server checks
// against this so a visitor abroad (e.g. an NRI) is never rejected for picking their own today.
function earliestTodayAnywhere() {
  return new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export const callbackFormSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your full name")
    .max(100, "Name is too long")
    .regex(/^[a-zA-Z\s.'-]+$/, "Name can only contain letters and spaces"),
  phone: z
    .string()
    .trim()
    .regex(phoneRegex, "Enter a valid 10-digit Indian mobile number"),
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  customerType: z.enum(["individual", "corporate"], {
    errorMap: () => ({ message: "Select a customer type" }),
  }),
  insuranceCategory: z.enum(["corporate", "individual", "employee-benefits"], {
    errorMap: () => ({ message: "Select an insurance category" }),
  }),
  insuranceProduct: z.string().min(1, "Select an insurance product"),
  callbackDate: z
    .string({ required_error: "Select a preferred callback date" })
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Select a preferred callback date")
    .refine((value) => value >= earliestTodayAnywhere(), "Choose today or a later date"),
  callbackTime: z.enum(["morning", "afternoon", "evening"], {
    errorMap: () => ({ message: "Select a preferred callback time" }),
  }),
  message: z.string().trim().max(1000, "Message is too long").optional().or(z.literal("")),
  consent: z.literal(true, {
    errorMap: () => ({ message: "You must consent to be contacted" }),
  }),
  // Honeypot field — must stay empty. Bots that fill every field trip this.
  website: z.string().max(0).optional().or(z.literal("")),
});

export type CallbackFormValues = z.infer<typeof callbackFormSchema>;

export const callbackStatusValues = [
  "New",
  "Contacted",
  "In Progress",
  "Completed",
  "Closed",
] as const;
export type CallbackStatus = (typeof callbackStatusValues)[number];

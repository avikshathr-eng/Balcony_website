import { z } from "zod";

export const countryValues = ["IN", "US", "OTHER"] as const;

export const signupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required.")
    .max(100, "Name is too long."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, "Email is required.")
    .max(254, "Email is too long.")
    .email("Enter a valid email address."),
  country: z.enum(countryValues, {
    error: "Select a country.",
  }),
  wantsBeta: z.boolean().optional().default(false),
  marketingConsent: z.boolean().optional().default(false),
  // Honeypot: real users never see or fill this field. Bots that
  // autofill every input will trip it.
  website: z.string().max(0, "Bot check failed.").optional().default(""),
});

export type SignupInput = z.infer<typeof signupSchema>;

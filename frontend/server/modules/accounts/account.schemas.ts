import { z } from "zod";
import { MIN_PASSWORD_LENGTH } from "@/lib/account";
import { lagosToday } from "@/lib/reservations";
import { emailSchema, phoneSchema, requiredText } from "@/server/core/validation";

const newPassword = z
  .string()
  .min(MIN_PASSWORD_LENGTH, `Use at least ${MIN_PASSWORD_LENGTH} characters for your password`)
  .max(200, "That password is too long");

const enteredPassword = z.string().min(1, "Enter your password").max(200);

export const registerSchema = z.object({ name: requiredText("Your name", 100), email: emailSchema, password: newPassword });

export const signInSchema = z.object({ email: emailSchema, password: enteredPassword });

export const passwordResetRequestSchema = z.object({ email: emailSchema });

export const passwordResetSchema = z.object({ token: z.string().min(20).max(200), password: newPassword });

export const emailVerificationSchema = z.object({ token: z.string().min(20).max(200) });

export const changePasswordSchema = z.object({ currentPassword: enteredPassword, newPassword });

export const profileChangeSchema = z.object({
  name: requiredText("Your name", 100).optional(),
  email: emailSchema.optional(),
  phone: z.union([z.literal(""), phoneSchema]).optional(),
  birthday: z
    .union([
      z.literal(""),
      z.iso.date("Enter a valid date").refine((d) => d >= "1900-01-01" && d <= lagosToday(), "Enter a valid date"),
    ])
    .optional(),
  /** Needed only to change the email address */
  currentPassword: z.string().max(200).optional(),
});
export type ProfileChange = z.infer<typeof profileChangeSchema>;

export const addressSchema = z.object({
  type: z.enum(["home", "work", "other"]),
  label: requiredText("A name for this address", 40),
  fullName: requiredText("Your name", 100),
  phone: phoneSchema,
  address: requiredText("Street address"),
  city: requiredText("City", 80),
  state: requiredText("State", 80),
  zipCode: z.string().trim().max(20).default(""),
  notes: z.string().trim().max(300, "Those directions are too long").default(""),
  isDefault: z.boolean().default(false),
});
export type AddressInput = z.infer<typeof addressSchema>;

export const preferencesSchema = z.object({ marketingEmails: z.boolean(), newsletter: z.boolean() });

export const claimOrdersSchema = z.object({ orderIds: z.array(z.string().max(40)).max(100) });

import { z } from "zod";

/** Field rules shared by the request schemas of every module */

export const requiredText = (label: string, max = 200) =>
  z.string().trim().min(1, `${label} is required`).max(max, `${label} is too long`);

export const phoneSchema = z.string().trim().regex(/^\+?[\d\s()-]{7,20}$/, "Enter a valid phone number");

export const optionalPhoneSchema = z.union([z.literal(""), phoneSchema]).default("");

export const emailSchema = z.email("Enter a valid email address").max(200);

export const optionalEmailSchema = z.union([z.literal(""), emailSchema]).default("");

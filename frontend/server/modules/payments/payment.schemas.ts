import { z } from "zod";

export const startPaymentSchema = z.object({}).strict();

export const verifyPaymentSchema = z.object({ reference: z.string().trim().min(1).max(100) });

/** The part of a Paystack webhook this site reads */
export const paystackEventSchema = z.object({
  event: z.string(),
  data: z.object({ reference: z.string().max(100).optional() }).loose().optional(),
}).loose();

import { z } from "zod";
import { optionalEmailSchema, optionalPhoneSchema, phoneSchema, requiredText } from "@/server/core/validation";
import { ORDER_STATUSES } from "./order.entity";

/** Request bodies the orders API accepts. Prices are never read from the request. */

const orderBase = {
  clientKey: z.string().regex(/^[0-9a-f]{32}$/, "Invalid request"),
  items: z
    .array(z.object({ id: z.string().max(100), quantity: z.number().int().min(1).max(50) }))
    .min(1, "Your cart is empty")
    .max(60),
  promoCode: z.string().max(40).optional(),
  paymentMethod: z.enum(["card", "transfer", "cash"]),
};

const contact = {
  fullName: requiredText("Your name", 100),
  notes: z.string().trim().max(500, "That note is too long").default(""),
  email: optionalEmailSchema,
};

export const placeOrderSchema = z.discriminatedUnion("type", [
  z.object({
    ...orderBase,
    type: z.literal("delivery"),
    customer: z.object({
      ...contact,
      phone: phoneSchema,
      address: requiredText("Street address"),
      city: requiredText("City", 80),
      state: requiredText("State", 80),
      zipCode: z.string().trim().max(20).default(""),
    }),
  }),
  z.object({
    ...orderBase,
    type: z.literal("dine_in"),
    tableCode: z.string().max(40),
    customer: z.object({ ...contact, phone: optionalPhoneSchema }),
  }),
]);
export type PlaceOrderInput = z.infer<typeof placeOrderSchema>;

export const staffOrderChangeSchema = z
  .object({ status: z.enum(ORDER_STATUSES).optional(), paymentStatus: z.enum(["unpaid", "paid"]).optional() })
  .refine((change) => change.status || change.paymentStatus, "Nothing to change");

import { z } from "zod";
import { emailSchema, optionalPhoneSchema, requiredText } from "@/server/core/validation";
import { ENQUIRY_KINDS, ENQUIRY_STATUSES } from "./enquiry.entity";

export const submitEnquirySchema = z.object({
  kind: z.enum(ENQUIRY_KINDS),
  name: requiredText("Your name", 100),
  email: emailSchema,
  phone: optionalPhoneSchema,
  /** Label → answer, shown to staff as is */
  details: z
    .record(z.string().max(60), z.string().max(5000, "Your message is too long"))
    .refine((details) => Object.keys(details).length <= 15, "Too many fields"),
});
export type SubmitEnquiryInput = z.infer<typeof submitEnquirySchema>;

export const staffEnquiryChangeSchema = z.object({ status: z.enum(ENQUIRY_STATUSES) });

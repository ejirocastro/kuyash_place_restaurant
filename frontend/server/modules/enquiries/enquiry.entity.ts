import type { EnquiryKind, EnquiryStatus } from "@/lib/enquiries";

export type { EnquiryKind, EnquiryStatus };
export const ENQUIRY_KINDS = ["contact", "catering", "academy", "newsletter"] as const satisfies readonly EnquiryKind[];
export const ENQUIRY_STATUSES = ["new", "done"] as const satisfies readonly EnquiryStatus[];

/** The inbox shows new enquiries; the archive holds ones marked done */
export type EnquiryScope = "inbox" | "archive";

export interface Enquiry {
  id: string;
  kind: EnquiryKind;
  name: string;
  email: string;
  phone: string;
  details: Record<string, string>;
  status: EnquiryStatus;
  createdAt: Date;
  updatedAt: Date;
}

export type EnquiryKind = "contact" | "catering" | "academy" | "newsletter";
export type EnquiryStatus = "new" | "done";

/** A contact message, catering request, academy enrollment or newsletter sign-up, as the API returns it */
export interface Enquiry {
  id: string;
  kind: EnquiryKind;
  name: string;
  email: string;
  phone: string;
  /** Label → answer, shown to staff as is */
  details: Record<string, string>;
  status: EnquiryStatus;
  createdAt: string;
}

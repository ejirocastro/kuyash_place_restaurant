import type { Enquiry, EnquiryScope, EnquiryStatus } from "./enquiry.entity";

export interface EnquiryRepository {
  create(enquiry: Enquiry): Promise<Enquiry>;
  /** Newest first */
  list(scope: EnquiryScope, limit: number): Promise<Enquiry[]>;
  updateStatus(id: string, status: EnquiryStatus, at: Date): Promise<Enquiry | null>;
}

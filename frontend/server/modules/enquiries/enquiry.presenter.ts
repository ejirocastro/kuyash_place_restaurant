import type { Enquiry as EnquiryResponse } from "@/lib/enquiries";
import type { Enquiry } from "./enquiry.entity";

export function presentEnquiry(enquiry: Enquiry): EnquiryResponse {
  return {
    id: enquiry.id,
    kind: enquiry.kind,
    name: enquiry.name,
    email: enquiry.email,
    phone: enquiry.phone,
    details: enquiry.details,
    status: enquiry.status,
    createdAt: enquiry.createdAt.toISOString(),
  };
}

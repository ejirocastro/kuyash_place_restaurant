import "server-only";
import { NotFoundError } from "@/server/core/errors";
import type { EventBus } from "@/server/events/event-bus";
import { ID_PREFIX, newPublicId, normalizeId } from "@/server/core/ids";
import type { Enquiry, EnquiryScope, EnquiryStatus } from "./enquiry.entity";
import type { EnquiryRepository } from "./enquiry.repository";
import type { SubmitEnquiryInput } from "./enquiry.schemas";

/** Contact messages, catering requests, academy enrollments and newsletter sign-ups */
export class EnquiryService {
  constructor(
    private readonly enquiries: EnquiryRepository,
    private readonly events: EventBus,
    private readonly now: () => Date = () => new Date()
  ) {}

  async submit(input: SubmitEnquiryInput): Promise<Enquiry> {
    const now = this.now();
    const enquiry = await this.enquiries.create({
      id: newPublicId(ID_PREFIX.enquiry),
      ...input,
      status: "new",
      createdAt: now,
      updatedAt: now,
    });
    await this.events.publish({ type: "enquiry.received", enquiry });
    return enquiry;
  }

  list(scope: EnquiryScope): Promise<Enquiry[]> {
    return this.enquiries.list(scope, 200);
  }

  async setStatus(id: string, status: EnquiryStatus): Promise<Enquiry> {
    const enquiry = await this.enquiries.updateStatus(normalizeId(id), status, this.now());
    if (!enquiry) throw new NotFoundError("We couldn't find that message.");
    return enquiry;
  }
}

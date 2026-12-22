import "server-only";
import type { IndexDescription } from "mongodb";
import { MongoRepository } from "@/server/infrastructure/database/mongo-repository";
import type { Enquiry, EnquiryScope, EnquiryStatus } from "./enquiry.entity";
import type { EnquiryRepository } from "./enquiry.repository";

/** Form labels can contain dots and dollar signs, so details are stored as a list, not as field names */
type EnquiryDocument = Omit<Enquiry, "id" | "details"> & { _id: string; details: { label: string; value: string }[] };

const toDocument = ({ id, details, ...rest }: Enquiry): EnquiryDocument => ({
  _id: id,
  ...rest,
  details: Object.entries(details).map(([label, value]) => ({ label, value })),
});

const toEnquiry = ({ _id, details, ...rest }: EnquiryDocument): Enquiry => ({
  id: _id,
  ...rest,
  details: Object.fromEntries(details.map(({ label, value }) => [label, value])),
});

export class MongoEnquiryRepository extends MongoRepository<EnquiryDocument> implements EnquiryRepository {
  protected readonly collectionName = "enquiries";
  protected readonly indexes: IndexDescription[] = [{ key: { status: 1, createdAt: -1 }, name: "status_created" }];

  async create(enquiry: Enquiry): Promise<Enquiry> {
    await (await this.collection()).insertOne(toDocument(enquiry));
    return enquiry;
  }

  async list(scope: EnquiryScope, limit: number): Promise<Enquiry[]> {
    const documents = await (await this.collection())
      .find({ status: scope === "archive" ? "done" : "new" })
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray();
    return documents.map(toEnquiry);
  }

  async updateStatus(id: string, status: EnquiryStatus, at: Date): Promise<Enquiry | null> {
    const document = await (await this.collection()).findOneAndUpdate(
      { _id: id },
      { $set: { status, updatedAt: at } },
      { returnDocument: "after" }
    );
    return document && toEnquiry(document);
  }
}

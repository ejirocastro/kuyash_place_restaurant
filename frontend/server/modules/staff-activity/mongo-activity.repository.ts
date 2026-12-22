import "server-only";
import type { IndexDescription } from "mongodb";
import { MongoRepository } from "@/server/infrastructure/database/mongo-repository";
import type { ActivityEntry } from "./staff-activity.entity";
import type { ActivityRepository } from "./staff-activity.repository";

type ActivityDocument = Omit<ActivityEntry, "id"> & { _id: string };

const WEEK_SECONDS = 7 * 86_400;

export class MongoActivityRepository extends MongoRepository<ActivityDocument> implements ActivityRepository {
  protected readonly collectionName = "staff_activity";
  // The orders, bookings and messages themselves are kept; only the alerts expire
  protected readonly indexes: IndexDescription[] = [{ key: { at: 1 }, name: "expire_after_a_week", expireAfterSeconds: WEEK_SECONDS }];

  async append({ id, ...rest }: ActivityEntry): Promise<void> {
    await (await this.collection()).insertOne({ _id: id, ...rest });
  }

  async listSince(since: Date, limit: number): Promise<ActivityEntry[]> {
    const documents = await (await this.collection()).find({ at: { $gt: since } }).sort({ at: 1 }).limit(limit).toArray();
    return documents.map(({ _id, ...rest }) => ({ id: _id, ...rest }));
  }
}

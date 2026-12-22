import type { ActivityEntry } from "./staff-activity.entity";

export interface ActivityRepository {
  append(entry: ActivityEntry): Promise<void>;
  /** Entries after `since`, oldest first */
  listSince(since: Date, limit: number): Promise<ActivityEntry[]>;
}

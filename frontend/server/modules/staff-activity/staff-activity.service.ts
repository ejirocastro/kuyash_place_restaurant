import "server-only";
import { randomUUID } from "node:crypto";
import { SECTION_LINKS, type StaffActivity } from "@/lib/staff-activity";
import type { AppEvent } from "@/server/events/event-bus";
import type { ActivityEntry } from "./staff-activity.entity";
import { describe } from "./staff-activity.messages";
import type { ActivityRepository } from "./staff-activity.repository";

// Entries written by another server a moment late, or with a slightly different clock, still
// arrive: each check looks a little further back, and the staff page ignores ones it has seen
const OVERLAP_MS = 30_000;
const MAX_PER_CHECK = 50;

export interface ActivityFeed {
  events: StaffActivity[];
  /** Send back as `after` on the next check */
  cursor: string;
}

/** The feed behind staff alerts: records events, and hands staff pages what's new */
export class StaffActivityService {
  constructor(private readonly entries: ActivityRepository, private readonly now: () => Date = () => new Date()) {}

  /** Event handler: subscribed to the event bus in the container */
  readonly handle = async (event: AppEvent): Promise<void> => {
    const draft = describe(event);
    if (draft) await this.entries.append({ id: randomUUID(), at: this.now(), ...draft });
  };

  /** What's new since the last check. The first check (no cursor) only starts the feed, so opening the page doesn't replay old alerts. */
  async feed(after: string | null): Promise<ActivityFeed> {
    const now = this.now();
    const since = after ? new Date(after) : null;
    if (!since || Number.isNaN(since.getTime()) || since > now) return { events: [], cursor: now.toISOString() };

    const entries = await this.entries.listSince(new Date(since.getTime() - OVERLAP_MS), MAX_PER_CHECK);
    const latest = entries.reduce((max, e) => (e.at > max ? e.at : max), since);
    return { events: entries.map(present), cursor: latest.toISOString() };
  }
}

function present(entry: ActivityEntry): StaffActivity {
  return { ...entry, at: entry.at.toISOString(), link: SECTION_LINKS[entry.section] };
}

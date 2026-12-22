import type { StaffActivityKind, StaffSection } from "@/lib/staff-activity";

/** One entry in the staff alert feed. Kept for a week. */
export interface ActivityEntry {
  id: string;
  kind: StaffActivityKind;
  section: StaffSection;
  at: Date;
  title: string;
  detail: string;
}

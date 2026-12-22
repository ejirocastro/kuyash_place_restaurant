/** Alerts shown to staff, shared by the staff pages and the API */

export type StaffSection = "orders" | "reservations" | "enquiries";

export type StaffActivityKind = "order.placed" | "order.paid" | "reservation.requested" | "enquiry.received";

export interface StaffActivity {
  id: string;
  kind: StaffActivityKind;
  section: StaffSection;
  /** ISO date */
  at: string;
  title: string;
  detail: string;
  /** Staff page that shows it */
  link: string;
}

export const SECTION_LINKS: Record<StaffSection, string> = {
  orders: "/staff",
  reservations: "/staff/reservations",
  enquiries: "/staff/enquiries",
};

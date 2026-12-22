export type ReservationStatus = "pending" | "confirmed" | "seated" | "cancelled";

/** A saved booking, as returned by the API */
export interface Reservation {
  id: string;
  /** YYYY-MM-DD */
  date: string;
  /** e.g. "7:30 PM" */
  time: string;
  guests: number;
  tableType: string;
  name: string;
  email: string;
  phone: string;
  specialRequests: string;
  status: ReservationStatus;
  createdAt: string;
}

export const RESERVATION_TIMES = [
  "11:00 AM", "11:30 AM", "12:00 PM", "12:30 PM", "1:00 PM", "1:30 PM",
  "2:00 PM", "5:00 PM", "5:30 PM", "6:00 PM", "6:30 PM", "7:00 PM",
  "7:30 PM", "8:00 PM", "8:30 PM", "9:00 PM", "9:30 PM", "10:00 PM",
];

/** "2026-12-24" → "Thursday, 24 December 2026", without shifting the day by timezone */
export function formatReservationDate(date: string): string {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString("en-GB", {
    weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  });
}

/** Today's date (YYYY-MM-DD) in Nigeria */
export function lagosToday(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" });
}

import type { ReservationStatus } from "@/lib/reservations";

export type { ReservationStatus };
export const RESERVATION_STATUSES = ["pending", "confirmed", "seated", "cancelled"] as const satisfies readonly ReservationStatus[];
export const TABLE_TYPES = ["indoor", "outdoor", "private"] as const;

/** Upcoming bookings are today's and later; past ones are before today */
export type ReservationScope = "upcoming" | "past";

export interface Reservation {
  /** Public booking number, e.g. RSV-7F3KQ-9XM2B */
  id: string;
  /** Day of the booking in Lagos, YYYY-MM-DD */
  date: string;
  /** As shown to guests, e.g. "7:30 PM" */
  time: string;
  /** Minutes after midnight, so the day's bookings sort by time */
  minuteOfDay: number;
  guests: number;
  tableType: (typeof TABLE_TYPES)[number];
  name: string;
  email: string;
  phone: string;
  specialRequests: string;
  status: ReservationStatus;
  createdAt: Date;
  updatedAt: Date;
}

/** "7:30 PM" → 1170 */
export function minuteOfDay(time: string): number {
  const [, hours, minutes, period] = /^(\d{1,2}):(\d{2}) (AM|PM)$/.exec(time) ?? [];
  if (!hours) return 0;
  return ((Number(hours) % 12) + (period === "PM" ? 12 : 0)) * 60 + Number(minutes);
}

import { z } from "zod";
import { RESERVATION_TIMES, lagosToday } from "@/lib/reservations";
import { emailSchema, phoneSchema, requiredText } from "@/server/core/validation";
import { RESERVATION_STATUSES, TABLE_TYPES } from "./reservation.entity";

export const bookReservationSchema = z.object({
  date: z.iso.date("Choose a date").refine((date) => date >= lagosToday(), "That date has already passed"),
  time: z.enum(RESERVATION_TIMES, "Choose a time"),
  guests: z.number().int().min(1).max(20),
  tableType: z.enum(TABLE_TYPES, "Choose a table"),
  name: requiredText("Your name", 100),
  email: emailSchema,
  phone: phoneSchema,
  specialRequests: z.string().trim().max(1000, "Your request is too long").default(""),
});
export type BookReservationInput = z.infer<typeof bookReservationSchema>;

export const staffReservationChangeSchema = z.object({ status: z.enum(RESERVATION_STATUSES) });

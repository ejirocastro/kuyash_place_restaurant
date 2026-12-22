import type { Reservation as ReservationResponse } from "@/lib/reservations";
import type { Reservation } from "./reservation.entity";

export function presentReservation(reservation: Reservation): ReservationResponse {
  return {
    id: reservation.id,
    date: reservation.date,
    time: reservation.time,
    guests: reservation.guests,
    tableType: reservation.tableType,
    name: reservation.name,
    email: reservation.email,
    phone: reservation.phone,
    specialRequests: reservation.specialRequests,
    status: reservation.status,
    createdAt: reservation.createdAt.toISOString(),
  };
}

import type { Reservation, ReservationScope, ReservationStatus } from "./reservation.entity";

export interface ReservationRepository {
  create(reservation: Reservation): Promise<Reservation>;
  findById(id: string): Promise<Reservation | null>;
  /** Upcoming soonest first; past most recent first. `today` is YYYY-MM-DD. */
  list(scope: ReservationScope, today: string, limit: number): Promise<Reservation[]>;
  updateStatus(id: string, status: ReservationStatus, at: Date): Promise<Reservation | null>;
}

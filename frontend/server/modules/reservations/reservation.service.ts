import "server-only";
import { lagosToday } from "@/lib/reservations";
import { NotFoundError } from "@/server/core/errors";
import type { EventBus } from "@/server/events/event-bus";
import { ID_PREFIX, newPublicId, normalizeId } from "@/server/core/ids";
import { minuteOfDay, type Reservation, type ReservationScope, type ReservationStatus } from "./reservation.entity";
import type { ReservationRepository } from "./reservation.repository";
import type { BookReservationInput } from "./reservation.schemas";

const LIST_LIMITS: Record<ReservationScope, number> = { upcoming: 300, past: 100 };

/** Table bookings. They start as "pending" until staff confirm them. */
export class ReservationService {
  constructor(
    private readonly reservations: ReservationRepository,
    private readonly events: EventBus,
    private readonly now: () => Date = () => new Date(),
    private readonly today: () => string = lagosToday
  ) {}

  async book(input: BookReservationInput): Promise<Reservation> {
    const now = this.now();
    const reservation = await this.reservations.create({
      id: newPublicId(ID_PREFIX.reservation),
      ...input,
      minuteOfDay: minuteOfDay(input.time),
      status: "pending",
      createdAt: now,
      updatedAt: now,
    });
    await this.events.publish({ type: "reservation.requested", reservation });
    return reservation;
  }

  async get(id: string): Promise<Reservation> {
    const reservation = await this.reservations.findById(normalizeId(id));
    if (!reservation) throw new NotFoundError("We couldn't find that reservation.");
    return reservation;
  }

  list(scope: ReservationScope): Promise<Reservation[]> {
    return this.reservations.list(scope, this.today(), LIST_LIMITS[scope]);
  }

  async setStatus(id: string, status: ReservationStatus): Promise<Reservation> {
    const reservation = await this.reservations.updateStatus(normalizeId(id), status, this.now());
    if (!reservation) throw new NotFoundError("We couldn't find that reservation.");
    return reservation;
  }
}

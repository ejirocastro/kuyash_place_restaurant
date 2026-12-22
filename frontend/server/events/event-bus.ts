import "server-only";
import type { Enquiry } from "@/server/modules/enquiries/enquiry.entity";
import type { Order } from "@/server/modules/orders/order.entity";
import type { Reservation } from "@/server/modules/reservations/reservation.entity";

/**
 * Things that happened, announced by the services. Whatever reacts to them (staff alerts today;
 * email, SMS or push later) subscribes in the container, so the services never change for it.
 */
export type AppEvent =
  | { type: "order.placed"; order: Order }
  | { type: "order.paid"; order: Order }
  | { type: "reservation.requested"; reservation: Reservation }
  | { type: "enquiry.received"; enquiry: Enquiry };

export interface EventBus {
  publish(event: AppEvent): Promise<void>;
}

export type EventHandler = (event: AppEvent) => Promise<void>;

/**
 * Runs every handler before the request finishes (so serverless hosts don't drop the work).
 * A failing handler is logged and never fails the customer's order or booking.
 */
export class InProcessEventBus implements EventBus {
  constructor(private readonly handlers: EventHandler[]) {}

  async publish(event: AppEvent): Promise<void> {
    await Promise.all(
      this.handlers.map((handle) => handle(event).catch((err) => console.error(`Event handler failed for ${event.type}`, err)))
    );
  }
}

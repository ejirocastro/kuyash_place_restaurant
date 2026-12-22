import { formatNaira } from "@/lib/data/menu";
import { formatReservationDate } from "@/lib/reservations";
import type { AppEvent } from "@/server/events/event-bus";
import type { ActivityEntry } from "./staff-activity.entity";

type Draft = Omit<ActivityEntry, "id" | "at">;

const ENQUIRY_TITLES = { contact: "New message", catering: "New catering request", academy: "New academy enrollment" } as const;

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** What staff see for each event; null for events that shouldn't alert anyone */
export function describe(event: AppEvent): Draft | null {
  switch (event.type) {
    case "order.placed": {
      const { order } = event;
      const items = order.lines.reduce((sum, line) => sum + line.quantity, 0);
      return {
        kind: event.type,
        section: "orders",
        title: order.tableNumber ? `New order · Table ${order.tableNumber}` : "New delivery order",
        detail: `${order.customer.fullName} · ${plural(items, "item")} · ${formatNaira(order.pricing.total)}`,
      };
    }
    case "order.paid":
      return {
        kind: event.type,
        section: "orders",
        title: "Payment received",
        detail: `${formatNaira(event.order.pricing.total)} by card · ${event.order.customer.fullName} · ${event.order.id}`,
      };
    case "reservation.requested": {
      const { reservation: r } = event;
      return {
        kind: event.type,
        section: "reservations",
        title: "New reservation request",
        detail: `${r.name} · ${plural(r.guests, "guest")} · ${formatReservationDate(r.date)}, ${r.time}`,
      };
    }
    case "enquiry.received": {
      const { enquiry } = event;
      // Newsletter sign-ups are listed with the enquiries, but don't need anyone's attention
      if (enquiry.kind === "newsletter") return null;
      // The start of what they wrote, so staff can tell at a glance whether it's urgent
      const message = (enquiry.details.Message ?? enquiry.details.message ?? "").replace(/\s+/g, " ").trim();
      const excerpt = message.length > 80 ? `${message.slice(0, 79).trimEnd()}…` : message;
      const detail = [enquiry.name, excerpt ? `“${excerpt}”` : enquiry.email].join(" · ");
      return { kind: event.type, section: "enquiries", title: ENQUIRY_TITLES[enquiry.kind], detail };
    }
  }
}

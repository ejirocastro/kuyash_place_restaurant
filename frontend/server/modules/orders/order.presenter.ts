import type { HistoricalOrder } from "@/lib/store/orderHistoryStore";
import type { Order } from "./order.entity";

/** The order as the API returns it: the shape the customer and staff pages already use */
export function presentOrder(order: Order): HistoricalOrder {
  const { customer } = order;
  return {
    orderId: order.id,
    type: order.type,
    tableNumber: order.tableNumber ?? undefined,
    status: order.status,
    statusTimes: Object.fromEntries(
      Object.entries(order.statusHistory).map(([status, at]) => [status, new Date(at).toISOString()])
    ),
    paymentStatus: order.paymentStatus,
    orderDate: order.createdAt.toISOString(),
    items: order.lines.map(({ id, name, description, price, quantity, imageKey, image }) => ({
      id, name, description, price, quantity, imageKey, ...(image ? { image } : {}),
    })),
    deliveryAddress: {
      fullName: customer.fullName,
      phone: customer.phone,
      email: customer.email || undefined,
      address: customer.address ?? "",
      city: customer.city ?? "",
      state: customer.state ?? "",
      zipCode: customer.zipCode ?? "",
      deliveryNotes: customer.notes || undefined,
    },
    paymentMethod: order.paymentMethod,
    pricing: { ...order.pricing, tip: 0 },
    promoCode: order.promoCode ?? undefined,
    deliveryOption: "standard",
  };
}

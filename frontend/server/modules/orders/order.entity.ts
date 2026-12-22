import type { OrderType, Pricing } from "@/lib/pricing";
import type { CatalogLine } from "@/server/modules/catalog/menu-catalog";
import type { PaymentMethod } from "@/server/modules/payments/payment-options";

export const ORDER_STATUSES = ["confirmed", "preparing", "ontheway", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** Orders in these states have left the kitchen's queue */
export const FINISHED_ORDER_STATUSES: readonly OrderStatus[] = ["delivered", "cancelled"];

export type PaymentStatus = "unpaid" | "paid";

/** Open orders are the kitchen's queue; the archive holds finished ones */
export type ListScope = "open" | "archive";

export interface OrderCustomer {
  fullName: string;
  phone: string;
  email: string;
  notes: string;
  /** Delivery orders only */
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
}

export interface OrderLine extends CatalogLine {
  quantity: number;
}

export interface Order {
  /** Public order number, e.g. KYS-7F3KQ-9XM2B */
  id: string;
  /** Sent by the browser so a repeated tap returns the first order instead of placing another */
  clientKey: string;
  /** The account it was placed from, or null for a guest order */
  customerId: string | null;
  type: OrderType;
  tableNumber: number | null;
  status: OrderStatus;
  /** When each status was reached */
  statusHistory: Partial<Record<OrderStatus, Date>>;
  customer: OrderCustomer;
  lines: OrderLine[];
  pricing: Pricing;
  promoCode: string | null;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderChange {
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
}

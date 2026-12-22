import type { ListScope, Order, OrderChange } from "./order.entity";

/** Storage for orders. The service depends on this interface, never on a particular database. */
export interface OrderRepository {
  /** Saves a new order; if one with the same clientKey already exists, returns that one instead */
  create(order: Order): Promise<Order>;
  findById(id: string): Promise<Order | null>;
  /** Open orders oldest first (the kitchen's queue); archived ones newest first */
  list(scope: ListScope, limit: number): Promise<Order[]>;
  /** A customer's orders, newest first */
  listForCustomer(customerId: string, limit: number): Promise<Order[]>;
  /** Links guest orders to a customer. Orders already linked to an account are left alone. */
  assignToCustomer(ids: string[], customerId: string): Promise<void>;
  /**
   * Marks an unpaid order paid. `changed` is false when it was already paid, so a payment confirmed
   * twice at once (the customer returning, and the provider's webhook) is only counted once.
   */
  markPaid(id: string, at: Date): Promise<{ order: Order; changed: boolean } | null>;
  /** Applies the change and records when each new status was reached; null if there's no such order */
  update(id: string, change: OrderChange, at: Date): Promise<Order | null>;
}

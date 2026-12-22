import type { ListScope, Order, OrderChange } from "./order.entity";

/** Storage for orders. The service depends on this interface, never on a particular database. */
export interface OrderRepository {
  /** Saves a new order; if one with the same clientKey already exists, returns that one instead */
  create(order: Order): Promise<Order>;
  findById(id: string): Promise<Order | null>;
  /** Open orders oldest first (the kitchen's queue); archived ones newest first */
  list(scope: ListScope, limit: number): Promise<Order[]>;
  /** Applies the change and records when each new status was reached; null if there's no such order */
  update(id: string, change: OrderChange, at: Date): Promise<Order | null>;
}

import "server-only";
import { findPromo, priceOrder } from "@/lib/pricing";
import { NotFoundError, ValidationError } from "@/server/core/errors";
import { ID_PREFIX, newPublicId, normalizeId } from "@/server/core/ids";
import type { EventBus } from "@/server/events/event-bus";
import type { MenuCatalog } from "@/server/modules/catalog/menu-catalog";
import type { PaymentOptions } from "@/server/modules/payments/payment-options";
import type { TableCodeService } from "@/server/modules/tables/table-code.service";
import type { ListScope, Order, OrderChange, OrderLine } from "./order.entity";
import type { OrderRepository } from "./order.repository";
import type { PlaceOrderInput } from "./order.schemas";

const LIST_LIMITS: Record<ListScope, number> = { open: 200, archive: 100 };

/** Placing and managing orders. Prices always come from the menu catalog, never the request. */
export class OrderService {
  constructor(
    private readonly orders: OrderRepository,
    private readonly catalog: MenuCatalog,
    private readonly tables: TableCodeService,
    private readonly paymentOptions: PaymentOptions,
    private readonly events: EventBus,
    private readonly now: () => Date = () => new Date()
  ) {}

  /** `customerId` links the order to the signed-in account; null for guests */
  async place(input: PlaceOrderInput, customerId: string | null = null): Promise<Order> {
    const tableNumber = input.type === "dine_in" ? this.tables.tableFor(input.tableCode) : null;
    if (input.type === "dine_in" && tableNumber === null) {
      throw new ValidationError("We couldn't recognise your table. Please scan the code on the table again.");
    }
    if (!this.paymentOptions.isAvailable(input.paymentMethod)) {
      throw new ValidationError("That payment method isn't available right now. Please choose another.");
    }
    if (input.paymentMethod === "card" && !input.customer.email) {
      throw new ValidationError("An email address is needed for card payments, for your receipt.");
    }

    const lines = await this.priceLines(input.items);
    const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
    const promo = input.promoCode ? findPromo(input.promoCode) : undefined;
    const now = this.now();
    const id = newPublicId(ID_PREFIX.order);

    const order = await this.orders.create({
      id,
      clientKey: input.clientKey,
      customerId,
      type: input.type,
      tableNumber,
      status: "confirmed",
      statusHistory: { confirmed: now },
      customer: input.customer,
      lines,
      pricing: priceOrder(subtotal, promo, input.type),
      promoCode: promo?.code ?? null,
      paymentMethod: input.paymentMethod,
      paymentStatus: "unpaid",
      createdAt: now,
      updatedAt: now,
    });
    // A repeated tap returns the first order; only a genuinely new one is announced
    if (order.id === id) await this.events.publish({ type: "order.placed", order });
    return order;
  }

  async get(id: string): Promise<Order> {
    const order = await this.orders.findById(normalizeId(id));
    if (!order) throw new NotFoundError("We couldn't find that order.");
    return order;
  }

  list(scope: ListScope): Promise<Order[]> {
    return this.orders.list(scope, LIST_LIMITS[scope]);
  }

  async update(id: string, change: OrderChange): Promise<Order> {
    const order = await this.orders.update(normalizeId(id), change, this.now());
    if (!order) throw new NotFoundError("We couldn't find that order.");
    return order;
  }

  listForCustomer(customerId: string): Promise<Order[]> {
    return this.orders.listForCustomer(customerId, 100);
  }

  /** Links orders placed as a guest on this device to the account that just signed in */
  claimForCustomer(ids: string[], customerId: string): Promise<void> {
    return this.orders.assignToCustomer([...new Set(ids.map(normalizeId))], customerId);
  }

  /** Records a confirmed payment, announcing it only the first time */
  async markPaid(id: string): Promise<Order> {
    const result = await this.orders.markPaid(normalizeId(id), this.now());
    if (!result) throw new NotFoundError("We couldn't find that order.");
    if (result.changed) await this.events.publish({ type: "order.paid", order: result.order });
    return result.order;
  }

  private async priceLines(items: PlaceOrderInput["items"]): Promise<OrderLine[]> {
    const entries = await this.catalog.findLines(items.map((item) => item.id));
    return items.map(({ id, quantity }) => {
      const entry = entries.get(id);
      if (!entry) throw new ValidationError("Something in your cart is no longer on the menu. Please remove it and try again.");
      if (entry.unavailable === "sold_out") {
        throw new ValidationError(`Sorry, ${entry.line.name} has just sold out. Please remove it from your cart and try again.`);
      }
      if (entry.unavailable) {
        throw new ValidationError(`Sorry, ${entry.line.name} isn't available right now. Please remove it from your cart and try again.`);
      }
      return { ...entry.line, quantity };
    });
  }
}

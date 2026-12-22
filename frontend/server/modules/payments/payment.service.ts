import "server-only";
import { randomBytes } from "node:crypto";
import type { BankAccount } from "@/server/config/env";
import { PaymentFailedError, UnauthorizedError, ValidationError } from "@/server/core/errors";
import type { Order } from "@/server/modules/orders/order.entity";
import type { OrderService } from "@/server/modules/orders/order.service";
import type { PaymentGateway } from "./payment-gateway";
import type { PaymentOptions } from "./payment-options";
import { paystackEventSchema } from "./payment.schemas";

const toKobo = (naira: number) => Math.round(naira * 100);

/** References start with the order number, e.g. "KYS-7F3KQ-9XM2B-1a2b3c4d", so a payment can be traced to its order */
const REFERENCE = /^(KYS-[A-Z0-9]{5}-[A-Z0-9]{5})-[0-9a-f]{8}$/;

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export function orderIdFromReference(reference: string): string | null {
  return REFERENCE.exec(reference)?.[1] ?? null;
}

/** Taking payment for orders: card through the gateway, transfer to the restaurant's account */
export class PaymentService {
  constructor(
    private readonly orders: OrderService,
    private readonly gateway: PaymentGateway,
    private readonly options: PaymentOptions
  ) {}

  /** Account to pay into, shown only while a transfer order is unpaid */
  bankAccountFor(order: Order): BankAccount | null {
    return order.paymentMethod === "transfer" && order.paymentStatus === "unpaid" ? this.options.bankAccount : null;
  }

  /** Starts a card payment and returns the provider's page to send the customer to */
  async startCardPayment(orderId: string, siteOrigin: string): Promise<{ order: Order; url?: string }> {
    const order = await this.cardOrder(orderId);
    if (order.paymentStatus === "paid") return { order };
    if (order.status === "cancelled") throw new ValidationError("This order was cancelled.");
    const { url } = await this.gateway.createCheckout({
      reference: `${order.id}-${randomBytes(4).toString("hex")}`,
      amount: toKobo(order.pricing.total),
      currency: "NGN",
      email: order.customer.email,
      callbackUrl: `${siteOrigin}/orders/${order.id}`,
      metadata: { order_id: order.id },
    });
    return { order, url };
  }

  /** Called when the customer returns from the provider's page */
  async confirmCardPayment(orderId: string, reference: string): Promise<Order> {
    const order = await this.cardOrder(orderId);
    if (order.paymentStatus === "paid") return order;
    if (!(await this.isPaidInFull(order, reference))) {
      throw new PaymentFailedError("That payment didn't go through. You can try again.");
    }
    return this.orders.markPaid(order.id);
  }

  /** Marks orders paid even if the customer closes the page before returning from the provider */
  async handleWebhook(rawBody: string, signature: string | null): Promise<void> {
    if (!this.gateway.isAuthenticWebhook(rawBody, signature)) throw new UnauthorizedError("Invalid signature");
    const event = paystackEventSchema.safeParse(parseJson(rawBody));
    if (!event.success || event.data.event !== "charge.success") return;
    const reference = event.data.data?.reference ?? "";
    const orderId = orderIdFromReference(reference);
    if (!orderId) return;
    const order = await this.orders.get(orderId);
    if (order.paymentStatus !== "paid" && (await this.isPaidInFull(order, reference))) {
      await this.orders.markPaid(order.id);
    }
  }

  private async cardOrder(orderId: string): Promise<Order> {
    const order = await this.orders.get(orderId);
    if (order.paymentMethod !== "card") throw new ValidationError("This order isn't being paid by card.");
    return order;
  }

  /** Asks the provider directly, so a forged return link can't mark an order paid */
  private async isPaidInFull(order: Order, reference: string): Promise<boolean> {
    if (orderIdFromReference(reference) !== order.id) return false;
    const payment = await this.gateway.findTransaction(reference);
    return (
      payment.status === "success" &&
      payment.reference === reference &&
      payment.currency === "NGN" &&
      payment.amount >= toKobo(order.pricing.total)
    );
  }
}

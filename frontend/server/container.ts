import "server-only";
import { config } from "@/server/config/env";
import { database } from "@/server/infrastructure/database/mongo-client";
import { PaystackGateway } from "@/server/infrastructure/payments/paystack-gateway";
import { MongoRateLimiter } from "@/server/infrastructure/rate-limit/mongo-rate-limiter";
import { HmacSigner } from "@/server/infrastructure/security/hmac-signer";
import { StaticMenuCatalog } from "@/server/modules/catalog/static-menu-catalog";
import { MongoEnquiryRepository } from "@/server/modules/enquiries/mongo-enquiry.repository";
import { EnquiryService } from "@/server/modules/enquiries/enquiry.service";
import { HealthService } from "@/server/modules/health/health.service";
import { MongoOrderRepository } from "@/server/modules/orders/mongo-order.repository";
import { OrderService } from "@/server/modules/orders/order.service";
import { PaymentOptions } from "@/server/modules/payments/payment-options";
import { PaymentService } from "@/server/modules/payments/payment.service";
import { MongoReservationRepository } from "@/server/modules/reservations/mongo-reservation.repository";
import { ReservationService } from "@/server/modules/reservations/reservation.service";
import { StaffAuthService } from "@/server/modules/staff/staff-auth.service";
import { TableCodeService } from "@/server/modules/tables/table-code.service";

/**
 * Composition root: the only place that chooses concrete classes and wires them together.
 * Services receive their dependencies through constructors and know them only by interface, so
 * swapping MongoDB, Paystack or the static menu for something else is a change here alone.
 */
function build() {
  const settings = config();

  const signer = new HmacSigner(settings.appSecret, settings.isProduction);
  const tables = new TableCodeService(signer);
  const paymentOptions = new PaymentOptions(settings.paystack !== null, settings.bankAccount);

  const orders = new OrderService(new MongoOrderRepository(database), new StaticMenuCatalog(), tables, paymentOptions);

  return {
    orders,
    payments: new PaymentService(orders, new PaystackGateway(settings.paystack), paymentOptions),
    paymentOptions,
    reservations: new ReservationService(new MongoReservationRepository(database)),
    enquiries: new EnquiryService(new MongoEnquiryRepository(database)),
    tables,
    staffAuth: new StaffAuthService(signer, settings.staffPassword),
    rateLimiter: new MongoRateLimiter(database),
    health: new HealthService(database),
  };
}

export type Services = ReturnType<typeof build>;

let instance: Services | undefined;

/** Built on first use, at request time, so settings are read when the server runs rather than at build */
export function services(): Services {
  instance ??= build();
  return instance;
}

import "server-only";
import { config } from "@/server/config/env";
import { InProcessEventBus } from "@/server/events/event-bus";
import { database } from "@/server/infrastructure/database/mongo-client";
import { ConsoleEmailSender, DisabledEmailSender, ResendEmailSender } from "@/server/infrastructure/email/resend-email-sender";
import { PaystackGateway } from "@/server/infrastructure/payments/paystack-gateway";
import { MongoRateLimiter } from "@/server/infrastructure/rate-limit/mongo-rate-limiter";
import { HmacSigner } from "@/server/infrastructure/security/hmac-signer";
import { ScryptPasswordHasher } from "@/server/infrastructure/security/scrypt-password-hasher";
import { AuthenticationService } from "@/server/modules/accounts/authentication.service";
import { CustomerService } from "@/server/modules/accounts/customer.service";
import {
  MongoCustomerRepository,
  MongoPasswordResetRepository,
  MongoSessionRepository,
} from "@/server/modules/accounts/mongo-account.repositories";
import { PasswordResetService } from "@/server/modules/accounts/password-reset.service";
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
import { MongoActivityRepository } from "@/server/modules/staff-activity/mongo-activity.repository";
import { StaffActivityService } from "@/server/modules/staff-activity/staff-activity.service";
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

  const rateLimiter = new MongoRateLimiter(database);
  const emails = settings.email
    ? new ResendEmailSender(settings.email)
    : settings.isProduction
      ? new DisabledEmailSender()
      : new ConsoleEmailSender();

  const customers = new MongoCustomerRepository(database);
  const auth = new AuthenticationService(customers, new MongoSessionRepository(database), new ScryptPasswordHasher(), rateLimiter, emails);

  // Subscribers to what happens. Add email, SMS or push alerts here without touching the services.
  const staffActivity = new StaffActivityService(new MongoActivityRepository(database));
  const events = new InProcessEventBus([staffActivity.handle]);

  const orders = new OrderService(new MongoOrderRepository(database), new StaticMenuCatalog(), tables, paymentOptions, events);

  return {
    orders,
    payments: new PaymentService(orders, new PaystackGateway(settings.paystack), paymentOptions),
    paymentOptions,
    reservations: new ReservationService(new MongoReservationRepository(database), events),
    enquiries: new EnquiryService(new MongoEnquiryRepository(database), events),
    staffActivity,
    tables,
    staffAuth: new StaffAuthService(signer, settings.staffPassword),
    auth,
    passwordResets: new PasswordResetService(customers, new MongoPasswordResetRepository(database), auth, emails, rateLimiter),
    customers: new CustomerService(customers, auth),
    rateLimiter,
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

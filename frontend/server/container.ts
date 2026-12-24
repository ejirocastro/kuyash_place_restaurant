import "server-only";
import { config } from "@/server/config/env";
import { InProcessEventBus } from "@/server/events/event-bus";
import { database } from "@/server/infrastructure/database/mongo-client";
import { ConsoleEmailSender, DisabledEmailSender, ResendEmailSender } from "@/server/infrastructure/email/resend-email-sender";
import { PaystackGateway } from "@/server/infrastructure/payments/paystack-gateway";
import { MongoRateLimiter } from "@/server/infrastructure/rate-limit/mongo-rate-limiter";
import { HmacSigner } from "@/server/infrastructure/security/hmac-signer";
import { ScryptPasswordHasher } from "@/server/infrastructure/security/scrypt-password-hasher";
import { SharpImageProcessor } from "@/server/infrastructure/images/sharp-image-processor";
import { GridFsPhotoStore } from "@/server/infrastructure/storage/gridfs-photo-store";
import { AuthenticationService } from "@/server/modules/accounts/authentication.service";
import { CustomerService } from "@/server/modules/accounts/customer.service";
import { EmailVerificationService } from "@/server/modules/accounts/email-verification.service";
import {
  MongoCustomerRepository,
  MongoEmailVerificationRepository,
  MongoPasswordResetRepository,
  MongoSessionRepository,
} from "@/server/modules/accounts/mongo-account.repositories";
import { PasswordResetService } from "@/server/modules/accounts/password-reset.service";
import { MongoEnquiryRepository } from "@/server/modules/enquiries/mongo-enquiry.repository";
import { EnquiryService } from "@/server/modules/enquiries/enquiry.service";
import { HealthService } from "@/server/modules/health/health.service";
import { MenuService } from "@/server/modules/menu/menu.service";
import { startingMenu } from "@/server/modules/menu/menu.seed";
import { MongoMenuChangeLog, MongoMenuRepository } from "@/server/modules/menu/mongo-menu.repository";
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
 * swapping MongoDB, Paystack or the photo store for something else is a change here alone.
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
  const emailVerification = new EmailVerificationService(customers, new MongoEmailVerificationRepository(database), emails, rateLimiter);

  // Subscribers to what happens. Add email, SMS or push alerts here without touching the services.
  const staffActivity = new StaffActivityService(new MongoActivityRepository(database));
  const events = new InProcessEventBus([staffActivity.handle]);

  // The live menu, edited by staff. Orders are priced from it.
  const menu = new MenuService(
    new MongoMenuRepository(database),
    new MongoMenuChangeLog(database),
    new GridFsPhotoStore(database),
    new SharpImageProcessor(),
    startingMenu
  );

  const orders = new OrderService(new MongoOrderRepository(database), menu, tables, paymentOptions, events);

  return {
    orders,
    payments: new PaymentService(orders, new PaystackGateway(settings.paystack), paymentOptions),
    paymentOptions,
    reservations: new ReservationService(new MongoReservationRepository(database), events),
    enquiries: new EnquiryService(new MongoEnquiryRepository(database), events),
    staffActivity,
    tables,
    menu,
    staffAuth: new StaffAuthService(signer, settings.staffPassword, "staff"),
    // Shorter than a staff session: editing prices shouldn't stay unlocked on a shared till all day
    managerAuth: new StaffAuthService(signer, settings.managerPassword, "manager", 4),
    auth,
    emailVerification,
    passwordResets: new PasswordResetService(customers, new MongoPasswordResetRepository(database), auth, emailVerification, emails, rateLimiter),
    customers: new CustomerService(customers, auth, emailVerification),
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

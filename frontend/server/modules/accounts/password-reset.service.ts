import "server-only";
import { randomBytes } from "node:crypto";
import { BUSINESS } from "@/lib/data/business";
import { sha256 } from "@/server/core/crypto";
import { FeatureUnavailableError, ValidationError } from "@/server/core/errors";
import type { RateLimiter } from "@/server/infrastructure/rate-limit/rate-limiter";
import type { EmailSender } from "@/server/modules/notifications/email-sender";
import { passwordResetEmail } from "@/server/modules/notifications/email-templates";
import type { CustomerRepository, PasswordResetRepository } from "./account.repositories";
import type { AuthenticationService, SignedIn } from "./authentication.service";
import type { EmailVerificationService } from "./email-verification.service";
import { normalizeEmail } from "./customer.entity";

const LINK_MINUTES = 60;
// Reset emails to one address per 15 minutes, so the form can't be used to flood someone's inbox
const EMAILS_PER_ADDRESS = { bucket: "reset-email", max: 3, windowSeconds: 900 };

/** "Forgot password": emails a single-use link, then sets the new password */
export class PasswordResetService {
  constructor(
    private readonly customers: CustomerRepository,
    private readonly resets: PasswordResetRepository,
    private readonly auth: AuthenticationService,
    private readonly emailVerification: EmailVerificationService,
    private readonly emails: EmailSender,
    private readonly rateLimiter: RateLimiter,
    private readonly now: () => Date = () => new Date()
  ) {}

  /**
   * Sends a reset link if the email has an account. The reply is the same either way, so the form
   * can't be used to find out who has an account.
   */
  async request(email: string, siteOrigin: string): Promise<void> {
    if (!this.emails.enabled) {
      throw new FeatureUnavailableError(
        `Password reset by email isn't available yet. Please call us on ${BUSINESS.phones[0].display} and we'll help.`
      );
    }
    const address = normalizeEmail(email);
    if (!(await this.rateLimiter.consume(EMAILS_PER_ADDRESS, address))) return;
    const customer = await this.customers.findByEmail(address);
    if (!customer) return;

    const token = randomBytes(32).toString("base64url");
    const now = this.now();
    await this.resets.create({
      tokenHash: sha256(token),
      customerId: customer.id,
      createdAt: now,
      expiresAt: new Date(now.getTime() + LINK_MINUTES * 60_000),
    });
    // The token goes after #, which browsers never send to servers or to other sites
    const link = `${siteOrigin}/account/reset-password#token=${token}`;
    await this.emails.send(passwordResetEmail(customer.email, customer.name, link, LINK_MINUTES));
  }

  /**
   * Sets the new password, signs out every device, and signs this browser in. Opening the link
   * also confirms the email address.
   */
  async reset(token: string, newPassword: string, userAgent: string): Promise<SignedIn> {
    const customerId = await this.resets.consume(sha256(token), this.now());
    const customer = customerId ? await this.customers.findById(customerId) : null;
    if (!customer) throw new ValidationError("This reset link has expired or was already used. Please ask for a new one.");
    await this.auth.setPassword(customer, newPassword);
    await this.resets.deleteForCustomer(customer.id);
    const updated = await this.emailVerification.afterPasswordReset(customer);
    return { customer: updated, session: await this.auth.startSession(customer.id, userAgent) };
  }
}

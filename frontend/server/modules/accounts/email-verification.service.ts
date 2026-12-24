import "server-only";
import { randomBytes } from "node:crypto";
import { BUSINESS } from "@/lib/data/business";
import { sha256 } from "@/server/core/crypto";
import { ConflictError, FeatureUnavailableError, NotFoundError, TooManyRequestsError, ValidationError } from "@/server/core/errors";
import type { RateLimiter } from "@/server/infrastructure/rate-limit/rate-limiter";
import type { EmailSender } from "@/server/modules/notifications/email-sender";
import { confirmEmailEmail, confirmNewEmailEmail, emailChangedEmail } from "@/server/modules/notifications/email-templates";
import type { CustomerRepository, EmailVerificationRepository } from "./account.repositories";
import { isEmailVerified, normalizeEmail, type Customer, type CustomerChange, type EmailVerificationToken } from "./customer.entity";

const LINK_HOURS = 24;
// Links one account can ask for, and links one inbox can receive, so nobody can flood an inbox
const LINKS_PER_CUSTOMER = { bucket: "verify-email-customer", max: 5, windowSeconds: 3600 };
const LINKS_PER_ADDRESS = { bucket: "verify-email-address", max: 3, windowSeconds: 900 };

const TOO_MANY = "We've sent a few links already. Please check your inbox and spam folder, or try again later.";
const LINK_EXPIRED =
  "This link has expired or was already used. If you've already confirmed, you're all set. Otherwise, sign in and ask for a new link from your account page.";
const EMAIL_TAKEN = "An account with this email already exists. Sign in instead, or reset your password.";

export interface EmailConfirmed {
  email: string;
  /** True when this confirmed a change of address, rather than the sign-up address */
  changed: boolean;
}

/**
 * Proves a customer controls their email: a link is sent after sign-up, and a change of address
 * only takes effect once the new address opens its link. Unconfirmed customers can still order;
 * they just aren't sent offers (see canReceiveMarketing).
 */
export class EmailVerificationService {
  constructor(
    private readonly customers: CustomerRepository,
    private readonly verifications: EmailVerificationRepository,
    private readonly emails: EmailSender,
    private readonly rateLimiter: RateLimiter,
    private readonly now: () => Date = () => new Date()
  ) {}

  /** False when no email service is set up: then addresses can't be confirmed and changes apply at once */
  get available(): boolean {
    return this.emails.enabled;
  }

  /** After sign-up. Never fails the sign-up: a lost email can be sent again from the account page. */
  async sendAfterSignUp(customer: Customer, siteOrigin: string): Promise<void> {
    if (!this.available) return;
    await this.sendLink(customer, customer.email, "confirm", siteOrigin).catch((err) =>
      console.error("Couldn't send the confirm-your-email link", err)
    );
  }

  /** "Send a new link": for the pending new address if there is one, otherwise the current one */
  async resend(customer: Customer, siteOrigin: string): Promise<void> {
    this.ensureAvailable();
    if (customer.pendingEmail) return this.sendLink(customer, customer.pendingEmail, "change", siteOrigin);
    if (!isEmailVerified(customer)) return this.sendLink(customer, customer.email, "confirm", siteOrigin);
  }

  /**
   * Starts a change of address (the caller has already checked the password). The new address is
   * held as pending until its link is opened, so a typo can't lock the customer out.
   */
  async requestChange(customer: Customer, newEmail: string, siteOrigin: string): Promise<Customer> {
    const email = normalizeEmail(newEmail);
    if (email === customer.email) return customer.pendingEmail ? this.cancelChange(customer) : customer;
    if (!this.available) {
      // Nothing can be confirmed without email, so the change applies now and counts as unconfirmed
      return this.save(customer.id, { email, emailVerifiedAt: null, pendingEmail: null });
    }
    if (await this.customers.findByEmail(email)) throw new ConflictError(EMAIL_TAKEN);
    // Checked before saving, so a refused request leaves the account as it was
    await this.allowLink(customer, email);
    const updated = await this.save(customer.id, { pendingEmail: email });
    await this.sendLink(updated, email, "change", siteOrigin, true);
    return updated;
  }

  async cancelChange(customer: Customer): Promise<Customer> {
    return customer.pendingEmail ? this.save(customer.id, { pendingEmail: null }) : customer;
  }

  /** Opens a link from an email. Works in any browser, signed in or not. */
  async confirm(token: string): Promise<EmailConfirmed> {
    const record = await this.verifications.consume(sha256(token), this.now());
    const customer = record ? await this.customers.findById(record.customerId) : null;
    if (!record || !customer) throw new ValidationError(LINK_EXPIRED);

    if (record.purpose === "confirm") {
      if (customer.email !== record.email) {
        throw new ValidationError("This link is for an email address your account no longer uses, so there's nothing to confirm.");
      }
      if (!isEmailVerified(customer)) await this.save(customer.id, { emailVerifiedAt: this.now() });
      return { email: record.email, changed: false };
    }

    if (customer.pendingEmail !== record.email) {
      throw new ValidationError(
        "This email change was cancelled, or replaced by a newer one. Sign in to see which address your account uses."
      );
    }
    const previous = customer.email;
    await this.save(customer.id, { email: record.email, pendingEmail: null, emailVerifiedAt: this.now() });
    await this.verifications.deleteForCustomer(customer.id);
    await this.emails
      .send(emailChangedEmail(previous, customer.name, record.email))
      .catch((err) => console.error("Couldn't send the email-changed notice", err));
    return { email: record.email, changed: true };
  }

  /**
   * After a password reset. The reset link reached the customer's inbox, so their address is
   * confirmed; and any email change someone else started on the account is called off.
   */
  async afterPasswordReset(customer: Customer): Promise<Customer> {
    await this.verifications.deleteForCustomer(customer.id);
    if (isEmailVerified(customer) && !customer.pendingEmail) return customer;
    return this.save(customer.id, {
      emailVerifiedAt: customer.emailVerifiedAt ?? this.now(),
      pendingEmail: null,
    });
  }

  private async allowLink(customer: Customer, email: string): Promise<void> {
    const allowed =
      (await this.rateLimiter.consume(LINKS_PER_CUSTOMER, customer.id)) &&
      (await this.rateLimiter.consume(LINKS_PER_ADDRESS, email));
    if (!allowed) throw new TooManyRequestsError(TOO_MANY);
  }

  private async sendLink(
    customer: Customer,
    email: string,
    purpose: EmailVerificationToken["purpose"],
    siteOrigin: string,
    alreadyAllowed = false
  ) {
    if (!alreadyAllowed) await this.allowLink(customer, email);

    const token = randomBytes(32).toString("base64url");
    const now = this.now();
    await this.verifications.create({
      tokenHash: sha256(token),
      customerId: customer.id,
      email,
      purpose,
      createdAt: now,
      expiresAt: new Date(now.getTime() + LINK_HOURS * 3_600_000),
    });
    // The token goes after #, which browsers never send to servers, and which link scanners don't act on
    const link = `${siteOrigin}/account/verify-email#token=${token}`;
    const message =
      purpose === "confirm"
        ? confirmEmailEmail(email, customer.name, link, LINK_HOURS)
        : confirmNewEmailEmail(email, customer.name, link, LINK_HOURS);
    await this.emails.send(message);
  }

  private ensureAvailable() {
    if (!this.available) {
      throw new FeatureUnavailableError(
        `Email confirmation isn't available yet. Please call us on ${BUSINESS.phones[0].display} if you need help with your account.`
      );
    }
  }

  private async save(customerId: string, change: CustomerChange): Promise<Customer> {
    const updated = await this.customers.update(customerId, change, this.now());
    if (!updated) throw new NotFoundError("We couldn't find your account.");
    return updated;
  }
}

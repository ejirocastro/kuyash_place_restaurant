import "server-only";
import { randomBytes, randomUUID } from "node:crypto";
import { sha256 } from "@/server/core/crypto";
import { TooManyRequestsError, UnauthorizedError } from "@/server/core/errors";
import type { PasswordHasher } from "@/server/core/password";
import type { RateLimiter } from "@/server/infrastructure/rate-limit/rate-limiter";
import type { EmailSender } from "@/server/modules/notifications/email-sender";
import { passwordChangedEmail } from "@/server/modules/notifications/email-templates";
import type { CustomerRepository, SessionRepository } from "./account.repositories";
import { DEFAULT_PREFERENCES, normalizeEmail, type Customer } from "./customer.entity";

const SESSION_DAYS = 30;
const DAY = 86_400_000;
const WRONG_DETAILS = "That email and password don't match. Try again, or reset your password.";
// Guesses at one account's password, from anywhere, per 15 minutes
const SIGN_IN_ATTEMPTS_PER_EMAIL = { bucket: "sign-in-email", max: 8, windowSeconds: 900 };

/** What the browser keeps: the raw token goes in the cookie, only its hash is stored */
export interface IssuedSession {
  token: string;
  maxAgeSeconds: number;
}

export interface SignedIn {
  customer: Customer;
  session: IssuedSession;
}

/** Signing up, signing in and out, and passwords */
export class AuthenticationService {
  private dummyHash: Promise<string> | undefined;

  constructor(
    private readonly customers: CustomerRepository,
    private readonly sessions: SessionRepository,
    private readonly hasher: PasswordHasher,
    private readonly rateLimiter: RateLimiter,
    private readonly emails: EmailSender,
    private readonly now: () => Date = () => new Date()
  ) {}

  async register(input: { name: string; email: string; password: string }, userAgent: string): Promise<SignedIn> {
    const now = this.now();
    const customer = await this.customers.create({
      id: randomUUID(),
      email: normalizeEmail(input.email),
      name: input.name,
      phone: "",
      birthday: "",
      passwordHash: await this.hasher.hash(input.password),
      emailVerifiedAt: null,
      pendingEmail: null,
      addresses: [],
      preferences: DEFAULT_PREFERENCES,
      passwordChangedAt: now,
      createdAt: now,
      updatedAt: now,
    });
    return { customer, session: await this.startSession(customer.id, userAgent) };
  }

  async signIn(input: { email: string; password: string }, userAgent: string): Promise<SignedIn> {
    const email = normalizeEmail(input.email);
    if (!(await this.rateLimiter.consume(SIGN_IN_ATTEMPTS_PER_EMAIL, email))) {
      throw new TooManyRequestsError("Too many attempts for this account. Please wait 15 minutes, or reset your password.");
    }
    const customer = await this.customers.findByEmail(email);
    // Check a password even when there's no such account, so the reply takes the same time either way
    const valid = await this.hasher.verify(input.password, customer?.passwordHash ?? (await this.placeholderHash()));
    if (!customer || !valid) throw new UnauthorizedError(WRONG_DETAILS);
    return { customer, session: await this.startSession(customer.id, userAgent) };
  }

  /** The signed-in customer for a session cookie, or null. Active sessions are kept alive for another 30 days. */
  async resolve(token: string | undefined): Promise<Customer | null> {
    if (!token) return null;
    const now = this.now();
    const session = await this.sessions.findActive(sha256(token), now);
    if (!session) return null;
    const customer = await this.customers.findById(session.customerId);
    if (!customer) return null;
    // Extend at most once a day, rather than writing on every request
    if (session.expiresAt.getTime() - now.getTime() < (SESSION_DAYS - 1) * DAY) {
      await this.sessions.extend(session.tokenHash, new Date(now.getTime() + SESSION_DAYS * DAY));
    }
    return customer;
  }

  async signOut(token: string | undefined): Promise<void> {
    if (token) await this.sessions.delete(sha256(token));
  }

  /** Signs out every other device; the current one stays signed in */
  async signOutOtherDevices(customerId: string, currentToken: string): Promise<void> {
    await this.sessions.deleteForCustomer(customerId, sha256(currentToken));
  }

  async verifyPassword(customer: Customer, password: string): Promise<boolean> {
    return this.hasher.verify(password, customer.passwordHash);
  }

  async changePassword(customer: Customer, currentPassword: string, newPassword: string, currentToken: string): Promise<void> {
    if (!(await this.verifyPassword(customer, currentPassword))) throw new UnauthorizedError("Your current password isn't right.");
    await this.setPassword(customer, newPassword, currentToken);
  }

  /** Saves a new password, signs out every other session, and tells the customer by email */
  async setPassword(customer: Customer, newPassword: string, keepToken?: string): Promise<void> {
    const now = this.now();
    await this.customers.update(customer.id, { passwordHash: await this.hasher.hash(newPassword), passwordChangedAt: now }, now);
    await this.sessions.deleteForCustomer(customer.id, keepToken ? sha256(keepToken) : undefined);
    if (this.emails.enabled) {
      await this.emails.send(passwordChangedEmail(customer.email, customer.name)).catch((err) =>
        console.error("Couldn't send the password-changed email", err)
      );
    }
  }

  async startSession(customerId: string, userAgent: string): Promise<IssuedSession> {
    const token = randomBytes(32).toString("base64url");
    const now = this.now();
    await this.sessions.create({
      tokenHash: sha256(token),
      customerId,
      userAgent: userAgent.slice(0, 300),
      createdAt: now,
      expiresAt: new Date(now.getTime() + SESSION_DAYS * DAY),
    });
    return { token, maxAgeSeconds: SESSION_DAYS * 86_400 };
  }

  private placeholderHash(): Promise<string> {
    this.dummyHash ??= this.hasher.hash(randomBytes(16).toString("hex"));
    return this.dummyHash;
  }
}

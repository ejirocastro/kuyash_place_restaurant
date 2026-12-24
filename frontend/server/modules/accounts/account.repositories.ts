import type { Customer, CustomerChange, CustomerSession, EmailVerificationToken, PasswordResetToken } from "./customer.entity";

/** Storage the accounts services depend on. MongoDB implementations live next to this file. */

export interface CustomerRepository {
  /** Throws ConflictError if the email is already registered */
  create(customer: Customer): Promise<Customer>;
  findById(id: string): Promise<Customer | null>;
  findByEmail(email: string): Promise<Customer | null>;
  /** Throws ConflictError if a new email is already registered; null if there's no such customer */
  update(id: string, change: CustomerChange, at: Date): Promise<Customer | null>;
}

export interface SessionRepository {
  create(session: CustomerSession): Promise<void>;
  /** The session, if it exists and hasn't expired */
  findActive(tokenHash: string, now: Date): Promise<CustomerSession | null>;
  extend(tokenHash: string, expiresAt: Date): Promise<void>;
  delete(tokenHash: string): Promise<void>;
  /** Signs a customer out everywhere, optionally keeping one session */
  deleteForCustomer(customerId: string, exceptTokenHash?: string): Promise<void>;
}

export interface PasswordResetRepository {
  create(token: PasswordResetToken): Promise<void>;
  /** Uses up a token: returns its customer id if it was valid, and it can't be used again */
  consume(tokenHash: string, now: Date): Promise<string | null>;
  deleteForCustomer(customerId: string): Promise<void>;
}

export interface EmailVerificationRepository {
  create(token: EmailVerificationToken): Promise<void>;
  /** Uses up a token: returns it if it was valid, and it can't be used again */
  consume(tokenHash: string, now: Date): Promise<EmailVerificationToken | null>;
  deleteForCustomer(customerId: string): Promise<void>;
}

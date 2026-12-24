import type { CustomerPreferences, SavedAddress } from "@/lib/account";

export type { CustomerPreferences, SavedAddress };

export interface Customer {
  id: string;
  /** Always stored lower-case; unique */
  email: string;
  name: string;
  phone: string;
  /** YYYY-MM-DD, or empty */
  birthday: string;
  passwordHash: string;
  /** When the customer opened the link sent to `email`; null until then */
  emailVerifiedAt: Date | null;
  /** A new address waiting for its confirmation link to be opened; `email` stays in use until then */
  pendingEmail: string | null;
  addresses: SavedAddress[];
  preferences: CustomerPreferences;
  passwordChangedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export type CustomerChange = Partial<
  Pick<
    Customer,
    "email" | "name" | "phone" | "birthday" | "passwordHash" | "emailVerifiedAt" | "pendingEmail" | "addresses" | "preferences" | "passwordChangedAt"
  >
>;

/** A signed-in browser. Only a hash of the cookie's token is stored. */
export interface CustomerSession {
  tokenHash: string;
  customerId: string;
  userAgent: string;
  createdAt: Date;
  expiresAt: Date;
}

/** A single-use password reset link. Only a hash of the link's token is stored. */
export interface PasswordResetToken {
  tokenHash: string;
  customerId: string;
  createdAt: Date;
  expiresAt: Date;
}

/**
 * A single-use link that confirms the customer controls an address: their sign-up email, or a new
 * email they asked to change to. Only a hash of the link's token is stored.
 */
export interface EmailVerificationToken {
  tokenHash: string;
  customerId: string;
  /** The address the link was sent to */
  email: string;
  purpose: "confirm" | "change";
  createdAt: Date;
  expiresAt: Date;
}

export const isEmailVerified = (customer: Customer) => customer.emailVerifiedAt !== null;

/**
 * Offers and newsletters go only to customers who chose them and have confirmed their address, so
 * we never email someone who didn't sign up themselves. Account emails (password resets) don't wait.
 */
export const canReceiveMarketing = (customer: Customer, kind: keyof CustomerPreferences) =>
  isEmailVerified(customer) && customer.preferences[kind];

export const DEFAULT_PREFERENCES: CustomerPreferences = { marketingEmails: false, newsletter: false };

export const normalizeEmail = (email: string) => email.trim().toLowerCase();

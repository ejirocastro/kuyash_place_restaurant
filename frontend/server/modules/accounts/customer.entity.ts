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
  addresses: SavedAddress[];
  preferences: CustomerPreferences;
  passwordChangedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export type CustomerChange = Partial<
  Pick<Customer, "email" | "name" | "phone" | "birthday" | "passwordHash" | "addresses" | "preferences" | "passwordChangedAt">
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

export const DEFAULT_PREFERENCES: CustomerPreferences = { marketingEmails: false, newsletter: false };

export const normalizeEmail = (email: string) => email.trim().toLowerCase();

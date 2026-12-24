/** Customer account types shared by the pages and the API */

export type AddressType = "home" | "work" | "other";

export interface SavedAddress {
  id: string;
  type: AddressType;
  /** e.g. "Home", "Mum's place" */
  label: string;
  fullName: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  /** Directions for the rider */
  notes: string;
  isDefault: boolean;
}

export interface CustomerPreferences {
  /** Special offers by email */
  marketingEmails: boolean;
  newsletter: boolean;
}

export interface CustomerProfile {
  id: string;
  name: string;
  email: string;
  /** Whether the customer has opened the confirmation link sent to `email` */
  emailVerified: boolean;
  /** A new address waiting to be confirmed; `email` stays in use until then */
  pendingEmail: string | null;
  /** False when the site can't send email yet, so there's nothing to confirm */
  emailVerificationAvailable: boolean;
  phone: string;
  /** YYYY-MM-DD, or empty */
  birthday: string;
  addresses: SavedAddress[];
  preferences: CustomerPreferences;
  /** ISO date */
  memberSince: string;
}

export const MAX_SAVED_ADDRESSES = 10;
export const MIN_PASSWORD_LENGTH = 8;

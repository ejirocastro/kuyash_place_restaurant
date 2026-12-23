import "server-only";

/**
 * The one place that reads process.env. Everything else asks for typed settings from here.
 * Settings are read when first needed, not at import, so building the site never needs secrets.
 * See .env.example for what each one does.
 */

export interface BankAccount {
  bankName: string;
  accountNumber: string;
  accountName: string;
}

export interface AppConfig {
  isProduction: boolean;
  /** Public address of the site, without a trailing slash */
  siteUrl: string | null;
  database: { uri: string | null; name: string };
  /** Null when missing or too short; whatever needs it refuses to run without it in production */
  appSecret: string | null;
  /** Null when missing or too short; staff sign-in is then switched off */
  staffPassword: string | null;
  /** Unlocks menu editing. Null when missing, too short or the same as the staff password. */
  managerPassword: string | null;
  paystack: { secretKey: string; apiUrl: string } | null;
  bankAccount: BankAccount | null;
  /** Resend, for password reset emails. Null until both the key and the sender are set. */
  email: { apiKey: string; apiUrl: string; from: string } | null;
}

const MIN_SECRET_LENGTH = 32;
const MIN_STAFF_PASSWORD_LENGTH = 10;

const value = (name: string): string | null => process.env[name]?.trim() || null;

export function config(): AppConfig {
  const appSecret = value("APP_SECRET");
  const staffPassword = value("STAFF_PASSWORD");
  const managerPassword = value("MANAGER_PASSWORD");
  const paystackKey = value("PAYSTACK_SECRET_KEY");
  const bankName = value("BANK_NAME");
  const accountNumber = value("BANK_ACCOUNT_NUMBER");
  const accountName = value("BANK_ACCOUNT_NAME");
  const resendKey = value("RESEND_API_KEY");
  const emailFrom = value("EMAIL_FROM");

  return {
    isProduction: process.env.NODE_ENV === "production",
    siteUrl: value("NEXT_PUBLIC_SITE_URL")?.replace(/\/+$/, "") ?? null,
    database: { uri: value("MONGODB_URI"), name: value("MONGODB_DB") ?? "kuyash_place" },
    appSecret: appSecret && appSecret.length >= MIN_SECRET_LENGTH ? appSecret : null,
    staffPassword: staffPassword && staffPassword.length >= MIN_STAFF_PASSWORD_LENGTH ? staffPassword : null,
    // Must differ from the staff password, or everyone who can see orders could change prices
    managerPassword:
      managerPassword && managerPassword.length >= MIN_STAFF_PASSWORD_LENGTH && managerPassword !== staffPassword
        ? managerPassword
        : null,
    paystack: paystackKey
      ? { secretKey: paystackKey, apiUrl: value("PAYSTACK_API_URL") ?? "https://api.paystack.co" }
      : null,
    bankAccount: bankName && accountNumber && accountName ? { bankName, accountNumber, accountName } : null,
    email:
      resendKey && emailFrom
        ? { apiKey: resendKey, apiUrl: value("RESEND_API_URL") ?? "https://api.resend.com", from: emailFrom }
        : null,
  };
}

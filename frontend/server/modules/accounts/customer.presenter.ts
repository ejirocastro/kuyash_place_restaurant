import type { CustomerProfile } from "@/lib/account";
import { isEmailVerified, type Customer } from "./customer.entity";

/**
 * The account as the API returns it. The password hash never leaves the server.
 * `emailVerificationAvailable` is false when the site can't send email.
 */
export function presentCustomer(customer: Customer, emailVerificationAvailable: boolean): CustomerProfile {
  return {
    id: customer.id,
    name: customer.name,
    email: customer.email,
    emailVerified: isEmailVerified(customer),
    pendingEmail: customer.pendingEmail,
    emailVerificationAvailable,
    phone: customer.phone,
    birthday: customer.birthday,
    addresses: customer.addresses,
    preferences: customer.preferences,
    memberSince: customer.createdAt.toISOString(),
  };
}

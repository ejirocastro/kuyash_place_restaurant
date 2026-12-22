import type { CustomerProfile } from "@/lib/account";
import type { Customer } from "./customer.entity";

/** The account as the API returns it. The password hash never leaves the server. */
export function presentCustomer(customer: Customer): CustomerProfile {
  return {
    id: customer.id,
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    birthday: customer.birthday,
    addresses: customer.addresses,
    preferences: customer.preferences,
    memberSince: customer.createdAt.toISOString(),
  };
}

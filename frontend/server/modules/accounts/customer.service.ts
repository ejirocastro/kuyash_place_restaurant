import "server-only";
import { randomUUID } from "node:crypto";
import { MAX_SAVED_ADDRESSES } from "@/lib/account";
import { NotFoundError, UnauthorizedError, ValidationError } from "@/server/core/errors";
import type { CustomerRepository } from "./account.repositories";
import type { AddressInput, ProfileChange } from "./account.schemas";
import type { AuthenticationService } from "./authentication.service";
import { normalizeEmail, type Customer, type CustomerPreferences, type SavedAddress } from "./customer.entity";

/** A signed-in customer's profile, saved addresses and preferences */
export class CustomerService {
  constructor(
    private readonly customers: CustomerRepository,
    private readonly auth: AuthenticationService,
    private readonly now: () => Date = () => new Date()
  ) {}

  async updateProfile(customer: Customer, change: ProfileChange): Promise<Customer> {
    const email = change.email ? normalizeEmail(change.email) : undefined;
    if (email && email !== customer.email) {
      // Whoever controls the email can reset the password, so changing it needs the password
      if (!change.currentPassword || !(await this.auth.verifyPassword(customer, change.currentPassword))) {
        throw new UnauthorizedError("Enter your current password to change your email address.");
      }
    }
    return this.save(customer, { name: change.name, email, phone: change.phone, birthday: change.birthday });
  }

  async addAddress(customer: Customer, input: AddressInput): Promise<Customer> {
    if (customer.addresses.length >= MAX_SAVED_ADDRESSES) {
      throw new ValidationError(`You can save up to ${MAX_SAVED_ADDRESSES} addresses. Remove one to add another.`);
    }
    const address: SavedAddress = { id: randomUUID(), ...input, isDefault: input.isDefault || customer.addresses.length === 0 };
    return this.save(customer, { addresses: withSingleDefault([...customer.addresses, address], address.isDefault ? address.id : null) });
  }

  async updateAddress(customer: Customer, addressId: string, input: AddressInput): Promise<Customer> {
    const existing = this.findAddress(customer, addressId);
    const updated = { ...existing, ...input, isDefault: input.isDefault || existing.isDefault };
    const addresses = customer.addresses.map((a) => (a.id === addressId ? updated : a));
    return this.save(customer, { addresses: withSingleDefault(addresses, updated.isDefault ? updated.id : null) });
  }

  async removeAddress(customer: Customer, addressId: string): Promise<Customer> {
    const removed = this.findAddress(customer, addressId);
    const addresses = customer.addresses.filter((a) => a.id !== addressId);
    // Keep one default while any address is left
    const nextDefault = removed.isDefault ? (addresses[0]?.id ?? null) : null;
    return this.save(customer, { addresses: withSingleDefault(addresses, nextDefault) });
  }

  setPreferences(customer: Customer, preferences: CustomerPreferences): Promise<Customer> {
    return this.save(customer, { preferences });
  }

  private findAddress(customer: Customer, addressId: string): SavedAddress {
    const address = customer.addresses.find((a) => a.id === addressId);
    if (!address) throw new NotFoundError("We couldn't find that address. It may have been removed.");
    return address;
  }

  private async save(customer: Customer, change: Parameters<CustomerRepository["update"]>[1]): Promise<Customer> {
    const updated = await this.customers.update(customer.id, change, this.now());
    if (!updated) throw new NotFoundError("We couldn't find your account.");
    return updated;
  }
}

/** Makes `defaultId` the only default, or leaves defaults as they are when it's null */
function withSingleDefault(addresses: SavedAddress[], defaultId: string | null): SavedAddress[] {
  return defaultId ? addresses.map((a) => ({ ...a, isDefault: a.id === defaultId })) : addresses;
}

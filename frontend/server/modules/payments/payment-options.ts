import "server-only";
import type { BankAccount } from "@/server/config/env";

export type PaymentMethod = "card" | "transfer" | "cash";

/**
 * Which ways to pay are switched on. Card needs a Paystack key and transfer needs the bank
 * details; cash is always offered.
 */
export class PaymentOptions {
  constructor(private readonly cardEnabled: boolean, readonly bankAccount: BankAccount | null) {}

  available(): PaymentMethod[] {
    return [...(this.cardEnabled ? (["card"] as const) : []), ...(this.bankAccount ? (["transfer"] as const) : []), "cash"];
  }

  isAvailable(method: PaymentMethod): boolean {
    return this.available().includes(method);
  }
}

/**
 * What the payments module needs from a card payment provider. Paystack implements it today;
 * another provider would implement the same interface without changing the payments service.
 */

export interface CheckoutRequest {
  reference: string;
  /** In kobo */
  amount: number;
  currency: "NGN";
  email: string;
  callbackUrl: string;
  metadata: Record<string, string>;
}

export interface Transaction {
  reference: string;
  status: "success" | "failed" | "pending";
  /** In kobo */
  amount: number;
  currency: string;
}

export interface PaymentGateway {
  /** Starts a payment and returns the provider's page to send the customer to */
  createCheckout(request: CheckoutRequest): Promise<{ url: string }>;
  /** Asks the provider directly for the state of a payment */
  findTransaction(reference: string): Promise<Transaction>;
  /** True when a webhook really came from the provider */
  isAuthenticWebhook(rawBody: string, signature: string | null): boolean;
}

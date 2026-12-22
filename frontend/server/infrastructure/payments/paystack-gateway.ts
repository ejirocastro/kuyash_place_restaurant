import "server-only";
import { createHmac } from "node:crypto";
import { constantTimeEquals } from "@/server/core/crypto";
import { FeatureUnavailableError, UpstreamError } from "@/server/core/errors";
import type { CheckoutRequest, PaymentGateway, Transaction } from "@/server/modules/payments/payment-gateway";

interface PaystackSettings {
  secretKey: string;
  apiUrl: string;
}

interface PaystackResponse<T> {
  status: boolean;
  message?: string;
  data: T;
}

/** Card details are entered on Paystack's own page and never reach this site */
export class PaystackGateway implements PaymentGateway {
  constructor(private readonly settings: PaystackSettings | null) {}

  async createCheckout(request: CheckoutRequest): Promise<{ url: string }> {
    const data = await this.call<{ authorization_url: string }>("/transaction/initialize", {
      email: request.email,
      amount: request.amount,
      currency: request.currency,
      reference: request.reference,
      callback_url: request.callbackUrl,
      metadata: request.metadata,
    });
    return { url: data.authorization_url };
  }

  async findTransaction(reference: string): Promise<Transaction> {
    const data = await this.call<{ status: string; amount: number; currency: string; reference: string }>(
      `/transaction/verify/${encodeURIComponent(reference)}`
    );
    const status = data.status === "success" ? "success" : data.status === "failed" ? "failed" : "pending";
    return { reference: data.reference, status, amount: data.amount, currency: data.currency };
  }

  isAuthenticWebhook(rawBody: string, signature: string | null): boolean {
    if (!this.settings || !signature) return false;
    const expected = createHmac("sha512", this.settings.secretKey).update(rawBody).digest("hex");
    return constantTimeEquals(expected, signature);
  }

  private async call<T>(path: string, body?: unknown): Promise<T> {
    if (!this.settings) throw new FeatureUnavailableError("Card payment isn't available right now.");
    const response = await fetch(`${this.settings.apiUrl}${path}`, {
      method: body ? "POST" : "GET",
      headers: { Authorization: `Bearer ${this.settings.secretKey}`, "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(15_000),
      cache: "no-store",
    }).catch(() => null);
    const json = (await response?.json().catch(() => null)) as PaystackResponse<T> | null;
    if (!response?.ok || !json?.status) {
      console.error("Paystack request failed", path, response?.status, json?.message);
      throw new UpstreamError("We couldn't reach the payment service. Please try again.");
    }
    return json.data;
  }
}

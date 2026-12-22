import "server-only";
import { createHmac } from "node:crypto";
import { ConfigurationError } from "@/server/core/errors";
import type { Signer } from "@/server/core/crypto";

const DEVELOPMENT_SECRET = "local-development-only-secret-not-for-production";

/**
 * HMAC-SHA256 signer keyed by APP_SECRET. Changing the secret signs staff out and invalidates
 * every printed table code. Outside production a fixed secret is used if none is set.
 */
export class HmacSigner implements Signer {
  constructor(private readonly secret: string | null, private readonly isProduction: boolean) {}

  sign(purpose: string, value: string): string {
    return createHmac("sha256", this.key()).update(`${purpose}:${value}`).digest("base64url");
  }

  private key(): string {
    if (this.secret) return this.secret;
    if (!this.isProduction) return DEVELOPMENT_SECRET;
    throw new ConfigurationError("APP_SECRET", "must be set to at least 32 characters");
  }
}

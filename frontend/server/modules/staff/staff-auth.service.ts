import "server-only";
import { constantTimeEquals, type Signer } from "@/server/core/crypto";
import { FeatureUnavailableError, UnauthorizedError } from "@/server/core/errors";

export interface StaffSession {
  token: string;
  maxAgeSeconds: number;
}

const SESSION_HOURS = 12;

/**
 * Staff share one password (STAFF_PASSWORD). A session is "<expiry>.<signature>"; the password is
 * part of the signature, so changing it signs everyone out. With no password set, nobody can sign in.
 */
export class StaffAuthService {
  constructor(
    private readonly signer: Signer,
    private readonly password: string | null,
    private readonly now: () => number = Date.now
  ) {}

  isEnabled(): boolean {
    return this.password !== null;
  }

  signIn(password: string): StaffSession {
    if (!this.password) throw new FeatureUnavailableError("Staff sign-in isn't set up yet.");
    if (!constantTimeEquals(password, this.password)) throw new UnauthorizedError("Wrong password.");
    const expires = String(this.now() + SESSION_HOURS * 3_600_000);
    return { token: `${expires}.${this.signature(expires)}`, maxAgeSeconds: SESSION_HOURS * 3_600 };
  }

  isValidSession(token: string | undefined): boolean {
    if (!token || !this.password) return false;
    const [expires = "", signature = ""] = token.split(".");
    return Number(expires) > this.now() && constantTimeEquals(signature, this.signature(expires));
  }

  private signature(expires: string): string {
    return this.signer.sign("staff", `${expires}:${this.password}`);
  }
}

import "server-only";
import { constantTimeEquals, type Signer } from "@/server/core/crypto";
import { FeatureUnavailableError, UnauthorizedError } from "@/server/core/errors";

export interface StaffSession {
  token: string;
  maxAgeSeconds: number;
}

/**
 * A shared password that opens a timed session: the staff area (STAFF_PASSWORD) and, on top of it,
 * menu editing (MANAGER_PASSWORD). A session is "<expiry>.<signature>"; the realm and the password
 * are part of the signature, so a staff session can't pass as a manager one, and changing a
 * password signs everyone out of that realm. With no password set, nobody can sign in.
 */
export class StaffAuthService {
  constructor(
    private readonly signer: Signer,
    private readonly password: string | null,
    private readonly realm: "staff" | "manager" = "staff",
    private readonly sessionHours = 12,
    private readonly now: () => number = Date.now
  ) {}

  isEnabled(): boolean {
    return this.password !== null;
  }

  signIn(password: string): StaffSession {
    if (!this.password) {
      throw new FeatureUnavailableError(
        this.realm === "manager" ? "Menu editing isn't set up yet. Ask whoever runs the website to set the manager password." : "Staff sign-in isn't set up yet."
      );
    }
    if (!constantTimeEquals(password, this.password)) throw new UnauthorizedError("Wrong password.");
    const expires = String(this.now() + this.sessionHours * 3_600_000);
    return { token: `${expires}.${this.signature(expires)}`, maxAgeSeconds: this.sessionHours * 3_600 };
  }

  isValidSession(token: string | undefined): boolean {
    if (!token || !this.password) return false;
    const [expires = "", signature = ""] = token.split(".");
    return Number(expires) > this.now() && constantTimeEquals(signature, this.signature(expires));
  }

  private signature(expires: string): string {
    return this.signer.sign(this.realm, `${expires}:${this.password}`);
  }
}

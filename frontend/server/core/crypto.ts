import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";

/** Signs values so they can't be changed or forged without the secret (table codes, staff sessions) */
export interface Signer {
  sign(purpose: string, value: string): string;
}

/** Compares secrets in constant time, so the time taken doesn't reveal how much matched */
export function constantTimeEquals(a: string, b: string): boolean {
  const hash = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(hash(a), hash(b));
}

export const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

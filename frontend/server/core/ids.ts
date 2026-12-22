import "server-only";
import { randomInt } from "node:crypto";

// No 0/O/1/I/L/U, so codes are easy to read out over the phone
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTVWXYZ";

export const ID_PREFIX = { order: "KYS", reservation: "RSV", enquiry: "ENQ" } as const;

/**
 * e.g. "KYS-7F3KQ-9XM2B". The id doubles as the private link to an order or booking, so it is
 * random (about 49 bits) rather than sequential.
 */
export function newPublicId(prefix: string): string {
  const part = () => Array.from({ length: 5 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
  return `${prefix}-${part()}-${part()}`;
}

/** Ids arrive from links and typed codes; compare them in one form */
export const normalizeId = (id: string) => id.trim().toUpperCase();

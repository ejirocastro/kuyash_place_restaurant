import "server-only";
import { randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from "node:crypto";
import type { PasswordHasher } from "@/server/core/password";

const KEY_LENGTH = 64;
// About 64 MB and ~100 ms per hash. Node runs at most four at once (its thread pool), so memory
// stays bounded on a small server. Raise N later: old hashes keep their own settings.
const DEFAULTS = { N: 2 ** 16, r: 8, p: 1 };

function derive(password: string, salt: Buffer, options: { N: number; r: number; p: number }): Promise<Buffer> {
  const settings: ScryptOptions = { ...options, maxmem: 256 * 1024 * 1024 };
  return new Promise((resolve, reject) =>
    scrypt(password.normalize("NFKC"), salt, KEY_LENGTH, settings, (err, key) => (err ? reject(err) : resolve(key)))
  );
}

/** Stored as "scrypt$N$r$p$salt$hash" (base64url), using Node's built-in scrypt */
export class ScryptPasswordHasher implements PasswordHasher {
  constructor(private readonly options = DEFAULTS) {}

  async hash(password: string): Promise<string> {
    const salt = randomBytes(16);
    const key = await derive(password, salt, this.options);
    const { N, r, p } = this.options;
    return ["scrypt", N, r, p, salt.toString("base64url"), key.toString("base64url")].join("$");
  }

  async verify(password: string, storedHash: string): Promise<boolean> {
    const [scheme, N, r, p, salt, expected] = storedHash.split("$");
    if (scheme !== "scrypt" || !salt || !expected) return false;
    const key = await derive(password, Buffer.from(salt, "base64url"), { N: Number(N), r: Number(r), p: Number(p) });
    const wanted = Buffer.from(expected, "base64url");
    return key.length === wanted.length && timingSafeEqual(key, wanted);
  }
}

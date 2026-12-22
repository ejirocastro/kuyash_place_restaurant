/** One-way password hashing. The stored hash records its own settings, so they can be raised later. */
export interface PasswordHasher {
  hash(password: string): Promise<string>;
  verify(password: string, storedHash: string): Promise<boolean>;
}

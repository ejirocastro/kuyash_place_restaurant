import "server-only";
import type { IndexDescription } from "mongodb";
import { ConflictError } from "@/server/core/errors";
import { MongoRepository, isDuplicateKeyError } from "@/server/infrastructure/database/mongo-repository";
import type {
  CustomerRepository,
  EmailVerificationRepository,
  PasswordResetRepository,
  SessionRepository,
} from "./account.repositories";
import type { Customer, CustomerChange, CustomerSession, EmailVerificationToken, PasswordResetToken } from "./customer.entity";

const EMAIL_TAKEN = "An account with this email already exists. Sign in instead, or reset your password.";

type CustomerDocument = Omit<Customer, "id"> & { _id: string };

// Accounts made before email confirmation existed have neither field: they count as unconfirmed
const toCustomer = ({ _id, ...rest }: CustomerDocument): Customer => ({
  id: _id,
  ...rest,
  emailVerifiedAt: rest.emailVerifiedAt ?? null,
  pendingEmail: rest.pendingEmail ?? null,
});

export class MongoCustomerRepository extends MongoRepository<CustomerDocument> implements CustomerRepository {
  protected readonly collectionName = "customers";
  protected readonly indexes: IndexDescription[] = [{ key: { email: 1 }, name: "unique_email", unique: true }];

  async create({ id, ...rest }: Customer): Promise<Customer> {
    try {
      await (await this.collection()).insertOne({ _id: id, ...rest });
    } catch (err) {
      if (isDuplicateKeyError(err)) throw new ConflictError(EMAIL_TAKEN);
      throw err;
    }
    return { id, ...rest };
  }

  async findById(id: string): Promise<Customer | null> {
    const document = await (await this.collection()).findOne({ _id: id });
    return document && toCustomer(document);
  }

  async findByEmail(email: string): Promise<Customer | null> {
    const document = await (await this.collection()).findOne({ email });
    return document && toCustomer(document);
  }

  async update(id: string, change: CustomerChange, at: Date): Promise<Customer | null> {
    const set = Object.fromEntries(Object.entries(change).filter(([, value]) => value !== undefined));
    try {
      const document = await (await this.collection()).findOneAndUpdate(
        { _id: id },
        { $set: { ...set, updatedAt: at } },
        { returnDocument: "after" }
      );
      return document && toCustomer(document);
    } catch (err) {
      if (isDuplicateKeyError(err)) throw new ConflictError(EMAIL_TAKEN);
      throw err;
    }
  }
}

type SessionDocument = Omit<CustomerSession, "tokenHash"> & { _id: string };

export class MongoSessionRepository extends MongoRepository<SessionDocument> implements SessionRepository {
  protected readonly collectionName = "customer_sessions";
  protected readonly indexes: IndexDescription[] = [
    { key: { expiresAt: 1 }, name: "expire_sessions", expireAfterSeconds: 0 },
    { key: { customerId: 1 }, name: "customer" },
  ];

  async create({ tokenHash, ...rest }: CustomerSession): Promise<void> {
    await (await this.collection()).insertOne({ _id: tokenHash, ...rest });
  }

  async findActive(tokenHash: string, now: Date): Promise<CustomerSession | null> {
    const document = await (await this.collection()).findOne({ _id: tokenHash, expiresAt: { $gt: now } });
    if (!document) return null;
    const { _id, ...rest } = document;
    return { tokenHash: _id, ...rest };
  }

  async extend(tokenHash: string, expiresAt: Date): Promise<void> {
    await (await this.collection()).updateOne({ _id: tokenHash }, { $set: { expiresAt } });
  }

  async delete(tokenHash: string): Promise<void> {
    await (await this.collection()).deleteOne({ _id: tokenHash });
  }

  async deleteForCustomer(customerId: string, exceptTokenHash?: string): Promise<void> {
    await (await this.collection()).deleteMany(
      exceptTokenHash ? { customerId, _id: { $ne: exceptTokenHash } } : { customerId }
    );
  }
}

type ResetDocument = Omit<PasswordResetToken, "tokenHash"> & { _id: string };

export class MongoPasswordResetRepository extends MongoRepository<ResetDocument> implements PasswordResetRepository {
  protected readonly collectionName = "password_resets";
  protected readonly indexes: IndexDescription[] = [
    { key: { expiresAt: 1 }, name: "expire_resets", expireAfterSeconds: 0 },
    { key: { customerId: 1 }, name: "customer" },
  ];

  async create({ tokenHash, ...rest }: PasswordResetToken): Promise<void> {
    await (await this.collection()).insertOne({ _id: tokenHash, ...rest });
  }

  async consume(tokenHash: string, now: Date): Promise<string | null> {
    // Deleting it in the same step means two clicks on one link can't both succeed
    const document = await (await this.collection()).findOneAndDelete({ _id: tokenHash, expiresAt: { $gt: now } });
    return document?.customerId ?? null;
  }

  async deleteForCustomer(customerId: string): Promise<void> {
    await (await this.collection()).deleteMany({ customerId });
  }
}

type VerificationDocument = Omit<EmailVerificationToken, "tokenHash"> & { _id: string };

export class MongoEmailVerificationRepository
  extends MongoRepository<VerificationDocument>
  implements EmailVerificationRepository
{
  protected readonly collectionName = "email_verifications";
  protected readonly indexes: IndexDescription[] = [
    { key: { expiresAt: 1 }, name: "expire_verifications", expireAfterSeconds: 0 },
    { key: { customerId: 1 }, name: "customer" },
  ];

  async create({ tokenHash, ...rest }: EmailVerificationToken): Promise<void> {
    await (await this.collection()).insertOne({ _id: tokenHash, ...rest });
  }

  async consume(tokenHash: string, now: Date): Promise<EmailVerificationToken | null> {
    // Deleting it in the same step means two clicks on one link can't both succeed
    const document = await (await this.collection()).findOneAndDelete({ _id: tokenHash, expiresAt: { $gt: now } });
    if (!document) return null;
    const { _id, ...rest } = document;
    return { tokenHash: _id, ...rest };
  }

  async deleteForCustomer(customerId: string): Promise<void> {
    await (await this.collection()).deleteMany({ customerId });
  }
}

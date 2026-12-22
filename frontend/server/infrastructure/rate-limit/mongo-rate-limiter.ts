import "server-only";
import type { IndexDescription } from "mongodb";
import { sha256 } from "@/server/core/crypto";
import { MongoRepository, isDuplicateKeyError } from "@/server/infrastructure/database/mongo-repository";
import type { RateLimitRule, RateLimiter } from "./rate-limiter";

interface CounterDocument {
  _id: string;
  count: number;
  expiresAt: Date;
}

/**
 * Fixed-window counters kept in MongoDB, so the limit holds across every server instance.
 * Callers are stored only as a hash. MongoDB deletes expired counters by itself.
 */
export class MongoRateLimiter extends MongoRepository<CounterDocument> implements RateLimiter {
  protected readonly collectionName = "rate_limits";
  protected readonly indexes: IndexDescription[] = [
    { key: { expiresAt: 1 }, name: "expire_counters", expireAfterSeconds: 0 },
  ];

  async consume(rule: RateLimitRule, caller: string): Promise<boolean> {
    const counters = await this.collection();
    const key = `${rule.bucket}:${sha256(caller)}`;
    const now = new Date();
    // MongoDB clears expired counters only about once a minute, so end an old window here
    await counters.deleteOne({ _id: key, expiresAt: { $lte: now } });
    const counter = await this.increment(key, new Date(now.getTime() + rule.windowSeconds * 1000));
    return counter <= rule.max;
  }

  private async increment(key: string, expiresAt: Date, retried = false): Promise<number> {
    const counters = await this.collection();
    try {
      const counter = await counters.findOneAndUpdate(
        { _id: key },
        { $inc: { count: 1 }, $setOnInsert: { expiresAt } },
        { upsert: true, returnDocument: "after" }
      );
      return counter?.count ?? 1;
    } catch (err) {
      // Two first requests at the same moment: one creates the counter, the other counts again
      if (isDuplicateKeyError(err) && !retried) return this.increment(key, expiresAt, true);
      throw err;
    }
  }
}

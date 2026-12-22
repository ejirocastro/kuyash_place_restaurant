import "server-only";
import { MongoServerError, type Collection, type Db, type Document, type IndexDescription } from "mongodb";

export type DatabaseProvider = () => Promise<Db>;

// Collections whose indexes this process has already ensured
const ensured = new Map<string, Promise<void>>();

/**
 * Base for MongoDB repositories. Each one names its collection and indexes; the indexes are
 * created the first time the collection is used (creating an existing index does nothing).
 */
export abstract class MongoRepository<TDocument extends Document> {
  protected abstract readonly collectionName: string;
  protected abstract readonly indexes: IndexDescription[];

  constructor(private readonly db: DatabaseProvider) {}

  protected async collection(): Promise<Collection<TDocument>> {
    const collection = (await this.db()).collection<TDocument>(this.collectionName);
    if (!ensured.has(this.collectionName)) {
      const ready = this.indexes.length ? collection.createIndexes(this.indexes).then(() => undefined) : Promise.resolve();
      ensured.set(this.collectionName, ready);
      ready.catch(() => ensured.delete(this.collectionName));
    }
    await ensured.get(this.collectionName);
    return collection;
  }
}

export const isDuplicateKeyError = (err: unknown) => err instanceof MongoServerError && err.code === 11000;

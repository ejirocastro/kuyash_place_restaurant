import "server-only";
import type { IndexDescription } from "mongodb";
import { MongoRepository, isDuplicateKeyError, type DatabaseProvider } from "@/server/infrastructure/database/mongo-repository";
import type { CategoryRecord, DishRecord, MenuChange } from "./menu.entity";
import type { CategoryChanges, DishChanges, MenuChangeLog, MenuRepository } from "./menu.repository";

type CategoryDocument = Omit<CategoryRecord, "slug"> & { _id: string };
type DishDocument = Omit<DishRecord, "id"> & { _id: string };
type ChangeDocument = Omit<MenuChange, "id"> & { _id: string };

const fromCategory = ({ _id, ...rest }: CategoryDocument): CategoryRecord => ({ slug: _id, ...rest });
const fromDish = ({ _id, ...rest }: DishDocument): DishRecord => ({ id: _id, ...rest });

class CategoryCollection extends MongoRepository<CategoryDocument> {
  protected readonly collectionName = "menu_categories";
  protected readonly indexes: IndexDescription[] = [{ key: { position: 1 }, name: "by_position" }];
  get = () => this.collection();
}

class DishCollection extends MongoRepository<DishDocument> {
  protected readonly collectionName = "menu_dishes";
  protected readonly indexes: IndexDescription[] = [{ key: { category: 1, position: 1 }, name: "by_category_and_position" }];
  get = () => this.collection();
}

/** Records that the first menu was loaded, so deleting every dish later doesn't bring it back */
class MetaCollection extends MongoRepository<{ _id: string; at: Date }> {
  protected readonly collectionName = "menu_meta";
  protected readonly indexes: IndexDescription[] = [];
  get = () => this.collection();
}

export class MongoMenuRepository implements MenuRepository {
  private readonly categoryCollection: CategoryCollection;
  private readonly dishCollection: DishCollection;
  private readonly meta: MetaCollection;

  constructor(database: DatabaseProvider) {
    this.categoryCollection = new CategoryCollection(database);
    this.dishCollection = new DishCollection(database);
    this.meta = new MetaCollection(database);
  }

  async seedOnce(categories: CategoryRecord[], dishes: DishRecord[]): Promise<void> {
    try {
      await (await this.meta.get()).insertOne({ _id: "seed", at: new Date() });
    } catch (err) {
      if (isDuplicateKeyError(err)) return;
      throw err;
    }
    const upsert = <T extends { _id: string }>(docs: T[]) =>
      docs.map((doc) => ({ updateOne: { filter: { _id: doc._id }, update: { $setOnInsert: doc }, upsert: true } }));
    if (categories.length) {
      await (await this.categoryCollection.get()).bulkWrite(upsert(categories.map(({ slug, ...rest }) => ({ _id: slug, ...rest }))) as never);
    }
    if (dishes.length) {
      await (await this.dishCollection.get()).bulkWrite(upsert(dishes.map(({ id, ...rest }) => ({ _id: id, ...rest }))) as never);
    }
  }

  async categories(): Promise<CategoryRecord[]> {
    return (await (await this.categoryCollection.get()).find().sort({ position: 1, _id: 1 }).toArray()).map(fromCategory);
  }

  async dishes(): Promise<DishRecord[]> {
    return (await (await this.dishCollection.get()).find().sort({ position: 1, _id: 1 }).toArray()).map(fromDish);
  }

  async dish(id: string): Promise<DishRecord | null> {
    const doc = await (await this.dishCollection.get()).findOne({ _id: id });
    return doc ? fromDish(doc) : null;
  }

  async category(slug: string): Promise<CategoryRecord | null> {
    const doc = await (await this.categoryCollection.get()).findOne({ _id: slug });
    return doc ? fromCategory(doc) : null;
  }

  async insertCategory({ slug, ...rest }: CategoryRecord): Promise<boolean> {
    try {
      await (await this.categoryCollection.get()).insertOne({ _id: slug, ...rest });
      return true;
    } catch (err) {
      if (isDuplicateKeyError(err)) return false;
      throw err;
    }
  }

  async updateCategory(slug: string, changes: CategoryChanges): Promise<CategoryRecord | null> {
    const doc = await (await this.categoryCollection.get()).findOneAndUpdate({ _id: slug }, { $set: changes }, { returnDocument: "after" });
    return doc ? fromCategory(doc) : null;
  }

  async deleteCategory(slug: string): Promise<boolean> {
    return (await (await this.categoryCollection.get()).deleteOne({ _id: slug })).deletedCount === 1;
  }

  async insertDish({ id, ...rest }: DishRecord): Promise<boolean> {
    try {
      await (await this.dishCollection.get()).insertOne({ _id: id, ...rest });
      return true;
    } catch (err) {
      if (isDuplicateKeyError(err)) return false;
      throw err;
    }
  }

  async updateDish(id: string, changes: DishChanges): Promise<DishRecord | null> {
    const doc = await (await this.dishCollection.get()).findOneAndUpdate({ _id: id }, { $set: changes }, { returnDocument: "after" });
    return doc ? fromDish(doc) : null;
  }

  async deleteDish(id: string): Promise<DishRecord | null> {
    const doc = await (await this.dishCollection.get()).findOneAndDelete({ _id: id });
    return doc ? fromDish(doc) : null;
  }

  async countDishes(category: string): Promise<number> {
    return (await this.dishCollection.get()).countDocuments({ category });
  }

  async setCategoryOrder(slugs: string[]): Promise<void> {
    if (!slugs.length) return;
    await (await this.categoryCollection.get()).bulkWrite(
      slugs.map((slug, position) => ({ updateOne: { filter: { _id: slug }, update: { $set: { position } } } }))
    );
  }

  async setDishOrder(ids: string[]): Promise<void> {
    if (!ids.length) return;
    await (await this.dishCollection.get()).bulkWrite(
      ids.map((id, position) => ({ updateOne: { filter: { _id: id }, update: { $set: { position } } } }))
    );
  }
}

const NINETY_DAYS = 90 * 86_400;

export class MongoMenuChangeLog extends MongoRepository<ChangeDocument> implements MenuChangeLog {
  protected readonly collectionName = "menu_changes";
  protected readonly indexes: IndexDescription[] = [{ key: { at: 1 }, name: "expire_after_90_days", expireAfterSeconds: NINETY_DAYS }];

  async record({ id, ...rest }: MenuChange): Promise<void> {
    await (await this.collection()).insertOne({ _id: id, ...rest });
  }

  async recent(limit: number): Promise<MenuChange[]> {
    const docs = await (await this.collection()).find().sort({ at: -1 }).limit(limit).toArray();
    return docs.map(({ _id, ...rest }) => ({ id: _id, ...rest }));
  }
}

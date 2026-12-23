import type { CategoryRecord, DishRecord, MenuChange } from "./menu.entity";

export type DishChanges = Partial<Omit<DishRecord, "id" | "createdAt">>;
export type CategoryChanges = Partial<Omit<CategoryRecord, "slug">>;

/** Storage for the menu's categories and dishes */
export interface MenuRepository {
  /** Loads the first menu once per database; later calls (and other servers) do nothing */
  seedOnce(categories: CategoryRecord[], dishes: DishRecord[]): Promise<void>;
  categories(): Promise<CategoryRecord[]>;
  dishes(): Promise<DishRecord[]>;
  dish(id: string): Promise<DishRecord | null>;
  category(slug: string): Promise<CategoryRecord | null>;
  /** False when the slug is taken */
  insertCategory(category: CategoryRecord): Promise<boolean>;
  updateCategory(slug: string, changes: CategoryChanges): Promise<CategoryRecord | null>;
  deleteCategory(slug: string): Promise<boolean>;
  /** False when the id is taken */
  insertDish(dish: DishRecord): Promise<boolean>;
  updateDish(id: string, changes: DishChanges): Promise<DishRecord | null>;
  deleteDish(id: string): Promise<DishRecord | null>;
  countDishes(category: string): Promise<number>;
  /** Sets positions 0, 1, 2… in the given order */
  setCategoryOrder(slugs: string[]): Promise<void>;
  setDishOrder(ids: string[]): Promise<void>;
}

/** Who changed what on the menu, newest first */
export interface MenuChangeLog {
  record(change: MenuChange): Promise<void>;
  recent(limit: number): Promise<MenuChange[]>;
}

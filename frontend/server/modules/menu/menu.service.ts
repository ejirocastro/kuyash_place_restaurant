import "server-only";
import { randomUUID } from "node:crypto";
import { cartLineFor, formatNaira, slugify } from "@/lib/data/menu";
import type { CategoryInput, DishInput, PublicMenu, SoldOutMode } from "@/lib/menu";
import type { MenuItem } from "@/lib/types";
import { ConflictError, NotFoundError, ValidationError } from "@/server/core/errors";
import type { CatalogEntry, MenuCatalog } from "@/server/modules/catalog/menu-catalog";
import { isSoldOut, type CategoryRecord, type DishRecord, type MenuChange } from "./menu.entity";
import type { DishChanges, MenuChangeLog, MenuRepository } from "./menu.repository";
import type { ImageProcessor, PhotoStore } from "./photo-store";

/** The menu a new database starts with */
export interface MenuSeed {
  categories: CategoryRecord[];
  dishes: DishRecord[];
}

/** Customers may see a change this much later; orders always read the live menu */
const PUBLIC_MENU_SECONDS = 5;
const LAGOS_OFFSET_MS = 3_600_000; // UTC+1 all year

export const photoUrl = (photoId: string) => `/api/v1/menu/photos/${photoId}`;

type Editor = MenuChange["by"];

/**
 * The menu: what customers see, what orders are priced from, and how staff change it.
 * Anyone signed in to the staff area can mark a dish sold out; the rest needs the manager password
 * (checked by the controller). Every change is written to the change log.
 */
export class MenuService implements MenuCatalog {
  private cached: { until: number; menu: PublicMenu } | null = null;
  private seeding: Promise<void> | null = null;

  constructor(
    private readonly menu: MenuRepository,
    private readonly changes: MenuChangeLog,
    private readonly photos: PhotoStore,
    private readonly images: ImageProcessor,
    private readonly seed: () => MenuSeed,
    private readonly now: () => Date = () => new Date()
  ) {}

  // ─── Reading ──────────────────────────────────────────────────────────────────

  async publicMenu(): Promise<PublicMenu> {
    const clock = this.now().getTime();
    if (this.cached && this.cached.until > clock) return this.cached.menu;
    const [categories, dishes] = await this.load();
    const now = this.now();
    const visible = categories.filter((category) => !category.hidden);
    const menu: PublicMenu = {
      categories: visible.map(({ slug, label, emoji }) => ({ slug, label, emoji })),
      items: Object.fromEntries(
        visible.map((category) => [
          category.slug,
          dishes.filter((dish) => dish.category === category.slug).map((dish) => toMenuItem(dish, now)),
        ])
      ),
    };
    this.cached = { until: clock + PUBLIC_MENU_SECONDS * 1000, menu };
    return menu;
  }

  async findLines(lineIds: string[]): Promise<Map<string, CatalogEntry>> {
    const wanted = new Set(lineIds);
    const [categories, dishes] = await this.load();
    const hidden = new Set(categories.filter((c) => c.hidden).map((c) => c.slug));
    const now = this.now();
    const found = new Map<string, CatalogEntry>();
    for (const dish of dishes) {
      const item = toMenuItem(dish, now);
      const unavailable = item.soldOut ? "sold_out" : hidden.has(dish.category) ? "hidden" : null;
      for (const size of dish.sizes ?? [undefined]) {
        const line = cartLineFor(item, size);
        if (wanted.has(line.id)) found.set(line.id, { line, unavailable });
      }
    }
    return found;
  }

  /** The full menu for the staff page, including hidden categories and sold-out details */
  async staffView() {
    const [[categories, dishes], changes] = await Promise.all([this.load(), this.changes.recent(30)]);
    const now = this.now();
    return { categories, dishes: dishes.map((dish) => ({ ...dish, soldOut: isSoldOut(dish, now) ? dish.soldOut : null })), changes };
  }

  async photo(photoId: string) {
    const photo = await this.photos.find(photoId);
    if (!photo) throw new NotFoundError("Photo not found.");
    return photo;
  }

  // ─── Sold out (any staff) ────────────────────────────────────────────────────

  async setSoldOut(dishId: string, mode: SoldOutMode, by: Editor): Promise<DishRecord> {
    const dish = await this.requireDish(dishId);
    const soldOut = mode === "available" ? null : { until: mode === "today" ? this.endOfToday() : null };
    const updated = await this.update(dishId, { soldOut });
    await this.log(by, {
      available: `${dish.name} is available again`,
      today: `${dish.name} sold out for today`,
      until_back: `${dish.name} sold out until turned back on`,
    }[mode]);
    return updated;
  }

  // ─── Dishes (manager) ────────────────────────────────────────────────────────

  async createDish(input: DishInput): Promise<DishRecord> {
    const category = await this.requireCategory(input.category);
    const [, dishes] = await this.load();
    const now = this.now();
    const pricing = pricingOf(input);
    const position = Math.max(-1, ...dishes.filter((d) => d.category === category.slug).map((d) => d.position)) + 1;
    const taken = new Set(dishes.flatMap((d) => [d.id, ...(d.sizes ?? []).map((s) => cartLineFor(toMenuItem(d, now), s).id)]));
    const base = slugify(input.name) || "dish";

    for (let n = 1; n < 50; n++) {
      const id = n === 1 ? base : `${base}-${n}`;
      if (taken.has(id)) continue;
      const dish: DishRecord = {
        id,
        category: category.slug,
        name: input.name,
        description: input.description,
        ...pricing,
        photoId: null,
        position,
        soldOut: null,
        createdAt: now,
        updatedAt: now,
      };
      if (await this.menu.insertDish(dish)) {
        this.forget();
        await this.log("manager", `Added ${dish.name} to ${category.label} at ${describePrice(dish)}`);
        return dish;
      }
    }
    throw new ConflictError("Couldn't add that dish. Please try a different name.");
  }

  async updateDish(dishId: string, input: DishInput): Promise<DishRecord> {
    const before = await this.requireDish(dishId);
    const category = before.category === input.category ? null : await this.requireCategory(input.category);
    const changes: DishChanges = { name: input.name, description: input.description, ...pricingOf(input) };
    if (category) {
      const [, dishes] = await this.load();
      changes.category = category.slug;
      changes.position = Math.max(-1, ...dishes.filter((d) => d.category === category.slug).map((d) => d.position)) + 1;
    }
    const after = await this.update(dishId, changes);

    const notes: string[] = [];
    if (before.name !== after.name) notes.push(`renamed from ${before.name}`);
    if (describePrice(before) !== describePrice(after)) notes.push(`price ${describePrice(before)} → ${describePrice(after)}`);
    if (before.description !== after.description) notes.push("description changed");
    if (category) notes.push(`moved to ${category.label}`);
    if (notes.length) await this.log("manager", `${after.name}: ${notes.join("; ")}`);
    return after;
  }

  async deleteDish(dishId: string): Promise<void> {
    const dish = await this.menu.deleteDish(dishId);
    if (!dish) throw new NotFoundError("That dish has already been removed.");
    this.forget();
    // Past orders keep their own copy of the dish; only the photo goes
    if (dish.photoId) await this.photos.delete(dish.photoId);
    await this.log("manager", `Removed ${dish.name}`);
  }

  async setPhoto(dishId: string, upload: Buffer): Promise<DishRecord> {
    const dish = await this.requireDish(dishId);
    const photoId = await this.photos.save(await this.images.dishPhoto(upload));
    const updated = await this.menu.updateDish(dishId, { photoId, updatedAt: this.now() });
    if (!updated) {
      // Removed while the photo was uploading
      await this.photos.delete(photoId);
      throw new NotFoundError("That dish has been removed.");
    }
    this.forget();
    if (dish.photoId) await this.photos.delete(dish.photoId);
    await this.log("manager", `${dish.photoId ? "New" : "Added a"} photo for ${dish.name}`);
    return updated;
  }

  async removePhoto(dishId: string): Promise<DishRecord> {
    const dish = await this.requireDish(dishId);
    if (!dish.photoId) return dish;
    const updated = await this.update(dishId, { photoId: null });
    await this.photos.delete(dish.photoId);
    await this.log("manager", `Removed the photo of ${dish.name}`);
    return updated;
  }

  async reorderDishes(categorySlug: string, order: string[]): Promise<void> {
    const category = await this.requireCategory(categorySlug);
    const [, dishes] = await this.load();
    const current = dishes.filter((d) => d.category === category.slug).map((d) => d.id);
    if (!sameMembers(current, order)) throw outOfDate();
    await this.menu.setDishOrder(order);
    this.forget();
    await this.log("manager", `Reordered dishes in ${category.label}`);
  }

  // ─── Categories (manager) ────────────────────────────────────────────────────

  async createCategory(input: CategoryInput): Promise<CategoryRecord> {
    const [categories] = await this.load();
    const base = slugify(input.label) || "category";
    const position = Math.max(-1, ...categories.map((c) => c.position)) + 1;
    for (let n = 1; n < 50; n++) {
      const category: CategoryRecord = { slug: n === 1 ? base : `${base}-${n}`, label: input.label, emoji: input.emoji, hidden: input.hidden, position };
      if (await this.menu.insertCategory(category)) {
        this.forget();
        await this.log("manager", `Added the ${category.label} category${category.hidden ? " (hidden)" : ""}`);
        return category;
      }
    }
    throw new ConflictError("Couldn't add that category. Please try a different name.");
  }

  async updateCategory(slug: string, input: CategoryInput): Promise<CategoryRecord> {
    const before = await this.requireCategory(slug);
    const after = await this.menu.updateCategory(slug, { label: input.label, emoji: input.emoji, hidden: input.hidden });
    if (!after) throw new NotFoundError("That category has been removed.");
    this.forget();
    const notes: string[] = [];
    if (before.label !== after.label) notes.push(`renamed ${before.label} → ${after.label}`);
    if (before.emoji !== after.emoji) notes.push(`new icon ${after.emoji}`);
    if (before.hidden !== after.hidden) notes.push(after.hidden ? "hidden from the menu" : "shown on the menu again");
    if (notes.length) await this.log("manager", `${after.label} category: ${notes.join("; ")}`);
    return after;
  }

  async deleteCategory(slug: string): Promise<void> {
    const category = await this.requireCategory(slug);
    const count = await this.menu.countDishes(slug);
    if (count > 0) {
      throw new ConflictError(`Move or remove the ${count} dish${count === 1 ? "" : "es"} in ${category.label} first.`);
    }
    if (!(await this.menu.deleteCategory(slug))) throw new NotFoundError("That category has already been removed.");
    this.forget();
    await this.log("manager", `Removed the ${category.label} category`);
  }

  async reorderCategories(order: string[]): Promise<void> {
    const [categories] = await this.load();
    if (!sameMembers(categories.map((c) => c.slug), order)) throw outOfDate();
    await this.menu.setCategoryOrder(order);
    this.forget();
    await this.log("manager", "Reordered the categories");
  }

  // ─── Helpers ─────────────────────────────────────────────────────────────────

  private async load(): Promise<[CategoryRecord[], DishRecord[]]> {
    // The first use on a new database loads the starting menu
    this.seeding ??= (() => {
      const { categories, dishes } = this.seed();
      return this.menu.seedOnce(categories, dishes).catch((err) => {
        this.seeding = null;
        throw err;
      });
    })();
    await this.seeding;
    return Promise.all([this.menu.categories(), this.menu.dishes()]);
  }

  private async requireDish(id: string): Promise<DishRecord> {
    await this.load();
    const dish = await this.menu.dish(id);
    if (!dish) throw new NotFoundError("That dish has been removed. Reload the page to see the latest menu.");
    return dish;
  }

  private async requireCategory(slug: string): Promise<CategoryRecord> {
    await this.load();
    const category = await this.menu.category(slug);
    if (!category) throw new ValidationError("That category no longer exists. Reload the page to see the latest menu.");
    return category;
  }

  private async update(id: string, changes: DishChanges): Promise<DishRecord> {
    const dish = await this.menu.updateDish(id, { ...changes, updatedAt: this.now() });
    if (!dish) throw new NotFoundError("That dish has been removed. Reload the page to see the latest menu.");
    this.forget();
    return dish;
  }

  private forget() {
    this.cached = null;
  }

  private log(by: Editor, summary: string) {
    return this.changes.record({ id: randomUUID(), at: this.now(), by, summary });
  }

  /** Midnight at the end of today, Lagos time */
  private endOfToday(): Date {
    const lagos = new Date(this.now().getTime() + LAGOS_OFFSET_MS);
    return new Date(Date.UTC(lagos.getUTCFullYear(), lagos.getUTCMonth(), lagos.getUTCDate() + 1) - LAGOS_OFFSET_MS);
  }
}

export function toMenuItem(dish: DishRecord, now: Date): MenuItem {
  return {
    name: dish.name,
    description: dish.description,
    price: formatNaira(dish.price),
    imageKey: dish.id,
    ...(dish.sizes ? { sizes: dish.sizes } : {}),
    ...(dish.photoId ? { image: photoUrl(dish.photoId) } : {}),
    ...(isSoldOut(dish, now) ? { soldOut: true } : {}),
  };
}

function pricingOf(input: DishInput): Pick<DishRecord, "price" | "sizes"> {
  if (input.sizes?.length) return { price: input.sizes[0].price, sizes: input.sizes };
  return { price: input.price ?? 0, sizes: null };
}

function describePrice(dish: Pick<DishRecord, "price" | "sizes">): string {
  return dish.sizes ? dish.sizes.map((s) => `${s.label} ${formatNaira(s.price)}`).join(" · ") : formatNaira(dish.price);
}

const sameMembers = (a: string[], b: string[]) => a.length === b.length && new Set(b).size === b.length && a.every((x) => b.includes(x));

const outOfDate = () => new ConflictError("The menu changed while you were editing. Reload the page and try again.");

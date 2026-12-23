import "server-only";
import type { MenuChangeEntry, StaffMenu, StaffMenuCategory, StaffMenuDish } from "@/lib/menu";
import type { CategoryRecord, DishRecord, MenuChange } from "./menu.entity";
import { photoUrl } from "./menu.service";

export const presentCategory = ({ slug, label, emoji, hidden }: CategoryRecord): StaffMenuCategory => ({ slug, label, emoji, hidden });

export const presentDish = (dish: DishRecord): StaffMenuDish => ({
  id: dish.id,
  category: dish.category,
  name: dish.name,
  description: dish.description,
  price: dish.price,
  sizes: dish.sizes,
  image: dish.photoId ? photoUrl(dish.photoId) : null,
  soldOut: dish.soldOut ? { until: dish.soldOut.until?.toISOString() ?? null } : null,
});

export const presentChange = ({ id, at, by, summary }: MenuChange): MenuChangeEntry => ({ id, at: at.toISOString(), by, summary });

export function presentStaffMenu(
  view: { categories: CategoryRecord[]; dishes: DishRecord[]; changes: MenuChange[] },
  access: { canEdit: boolean; editingAvailable: boolean }
): StaffMenu {
  return {
    categories: view.categories.map(presentCategory),
    dishes: view.dishes.map(presentDish),
    changes: view.changes.map(presentChange),
    ...access,
  };
}

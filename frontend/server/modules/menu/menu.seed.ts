import "server-only";
import { MENU_CATEGORIES, MENU_ITEMS, menuItemId, menuItemPrice } from "@/lib/data/menu";
import type { MenuSeed } from "./menu.service";

/** The starting menu, from lib/data/menu.ts, for a new database */
export function startingMenu(now = new Date()): MenuSeed {
  return {
    categories: MENU_CATEGORIES.map(({ slug, label, emoji }, position) => ({ slug, label, emoji, position, hidden: false })),
    dishes: MENU_CATEGORIES.flatMap(({ slug }) =>
      (MENU_ITEMS[slug] ?? []).map((item, position) => ({
        id: menuItemId(item),
        category: slug,
        name: item.name,
        description: item.description,
        price: menuItemPrice(item),
        sizes: item.sizes ?? null,
        photoId: null,
        position,
        soldOut: null,
        createdAt: now,
        updatedAt: now,
      }))
    ),
  };
}

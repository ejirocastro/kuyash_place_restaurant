import "server-only";
import { MENU_CATEGORIES, MENU_ITEMS } from "@/lib/data/menu";
import type { PublicMenu } from "@/lib/menu";
import { services } from "@/server/container";

/**
 * The menu for the menu page. If the database can't be reached, the starting menu is shown so
 * customers can still browse (ordering then explains the problem and gives the phone number).
 */
export async function menuForPage(): Promise<PublicMenu> {
  try {
    return await services().menu.publicMenu();
  } catch (err) {
    console.error("Menu unavailable, showing the starting menu", err);
    return { categories: MENU_CATEGORIES, items: MENU_ITEMS };
  }
}

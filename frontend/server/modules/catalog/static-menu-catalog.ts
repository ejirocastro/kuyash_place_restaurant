import "server-only";
import { MENU_ITEMS, cartLineFor } from "@/lib/data/menu";
import type { CatalogLine, MenuCatalog } from "./menu-catalog";

/** The menu as published on the site (lib/data/menu) */
export class StaticMenuCatalog implements MenuCatalog {
  private readonly lines: ReadonlyMap<string, CatalogLine> = new Map(
    Object.values(MENU_ITEMS)
      .flat()
      .flatMap((item) => (item.sizes ?? [undefined]).map((size) => cartLineFor(item, size)))
      .map((line) => [line.id, line])
  );

  findLine(lineId: string): CatalogLine | null {
    return this.lines.get(lineId) ?? null;
  }
}

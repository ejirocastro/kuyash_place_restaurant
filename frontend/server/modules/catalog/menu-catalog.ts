/** Something that can be ordered, at the price the restaurant charges for it */
export interface CatalogLine {
  /** Cart line id: the dish id, plus the size for drinks sold in several bottle sizes */
  id: string;
  name: string;
  description: string;
  price: number;
  imageKey?: string;
}

/**
 * Where orders get their prices from. The menu lives in code today (StaticMenuCatalog); when staff
 * can edit the menu, a database-backed catalog implements this and nothing else changes.
 */
export interface MenuCatalog {
  findLine(lineId: string): CatalogLine | null;
}

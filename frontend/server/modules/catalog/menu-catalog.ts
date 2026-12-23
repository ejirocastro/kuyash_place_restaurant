/** Something that can be ordered, at the price the restaurant charges for it */
export interface CatalogLine {
  /** Cart line id: the dish id, plus the size for drinks sold in several bottle sizes */
  id: string;
  name: string;
  description: string;
  price: number;
  imageKey?: string;
  /** Address of the dish photo, when staff have uploaded one */
  image?: string;
}

export interface CatalogEntry {
  line: CatalogLine;
  /** Why it can't be ordered right now (sold out, or its category is hidden), or null if it can */
  unavailable: "sold_out" | "hidden" | null;
}

/** Where orders get their prices from: the live menu, read fresh for every order */
export interface MenuCatalog {
  /** The orderable lines among the given ids; ids not on the menu are left out */
  findLines(lineIds: string[]): Promise<Map<string, CatalogEntry>>;
}

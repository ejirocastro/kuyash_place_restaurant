// ─── Navigation ───────────────────────────────────────────────────────────────

export interface NavLink {
  label: string;
  href: string;
}

// ─── Menu ─────────────────────────────────────────────────────────────────────

export interface MenuCategory {
  label: string;
  slug: string;
  emoji: string;
}

export interface MenuItemSize {
  /** e.g. "40cl" */
  label: string;
  /** Naira */
  price: number;
}

export interface MenuItem {
  name: string;
  /** May be empty until the kitchen supplies one */
  description: string;
  /** Display price, e.g. "₦3,000" (the smallest size for items sold in sizes) */
  price: string;
  /** Item slug, e.g. "jollof-rice": its id and its key in IMAGES.menu */
  imageKey?: string;
  /** Sizes the item is sold in, each with its own price (fresh juices) */
  sizes?: MenuItemSize[];
  /** Photo uploaded by staff; when absent, IMAGES.menu[imageKey] or a placeholder is shown */
  image?: string;
  /** Marked sold out by staff: shown, but can't be ordered */
  soldOut?: boolean;
}

export type MenuCatalog = Record<string, MenuItem[]>;

// ─── Hero ─────────────────────────────────────────────────────────────────────

export interface HeroStat {
  value: string;
  label: string;
}

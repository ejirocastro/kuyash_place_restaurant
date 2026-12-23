import type { MenuCatalog, MenuCategory, MenuItemSize } from "@/lib/types";

/** The menu as customers see it: visible categories in order, each with its dishes in order */
export interface PublicMenu {
  categories: MenuCategory[];
  items: MenuCatalog;
}

/** How long a dish stays sold out: the rest of today, or until someone turns it back on */
export type SoldOutMode = "today" | "until_back" | "available";

export interface StaffMenuCategory {
  slug: string;
  label: string;
  emoji: string;
  hidden: boolean;
}

export interface StaffMenuDish {
  id: string;
  category: string;
  name: string;
  description: string;
  /** One price, or the first size's price for dishes sold in sizes */
  price: number;
  sizes: MenuItemSize[] | null;
  image: string | null;
  /** Null when available; `until` is null when it stays sold out until turned back on */
  soldOut: { until: string | null } | null;
}

export interface MenuChangeEntry {
  id: string;
  at: string;
  by: "manager" | "staff";
  summary: string;
}

/** Everything the staff menu page shows */
export interface StaffMenu {
  categories: StaffMenuCategory[];
  dishes: StaffMenuDish[];
  changes: MenuChangeEntry[];
  /** This browser has unlocked editing with the manager password */
  canEdit: boolean;
  /** A manager password is set up, so editing can be unlocked */
  editingAvailable: boolean;
}

export interface DishInput {
  name: string;
  category: string;
  description: string;
  /** Set for one price; null when sold in sizes */
  price: number | null;
  sizes: MenuItemSize[] | null;
}

export interface CategoryInput {
  label: string;
  emoji: string;
  hidden: boolean;
}

export const MENU_LIMITS = {
  maxPrice: 1_000_000,
  maxSizes: 6,
  /** Uploads larger than this are refused before resizing */
  maxPhotoBytes: 10 * 1024 * 1024,
  photoTypes: ["image/jpeg", "image/png", "image/webp"],
} as const;

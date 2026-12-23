import type { MenuItemSize } from "@/lib/types";

export interface CategoryRecord {
  /** Stable id, e.g. "rice"; kept when the label is renamed */
  slug: string;
  label: string;
  emoji: string;
  /** Lower comes first */
  position: number;
  /** Hidden categories and their dishes are left off the menu and can't be ordered */
  hidden: boolean;
}

export interface DishRecord {
  /** Stable id, e.g. "jollof-rice": used in carts, orders and shared links; kept when renamed */
  id: string;
  category: string;
  name: string;
  description: string;
  /** Naira. For dishes sold in sizes, the first size's price. */
  price: number;
  sizes: MenuItemSize[] | null;
  photoId: string | null;
  /** Lower comes first within the category */
  position: number;
  /** Null when available; `until` null means until someone turns it back on */
  soldOut: { until: Date | null } | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface MenuChange {
  id: string;
  at: Date;
  by: "manager" | "staff";
  summary: string;
}

export const isSoldOut = (dish: DishRecord, now: Date) =>
  dish.soldOut !== null && (dish.soldOut.until === null || dish.soldOut.until > now);

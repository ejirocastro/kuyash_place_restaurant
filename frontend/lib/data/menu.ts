import type { MenuCatalog, MenuCategory, MenuItem, MenuItemSize } from "@/lib/types";

/**
 * The menu as first loaded into the database. Staff edit the live menu at /staff/menu; this file
 * only seeds an empty database (and stands in if the database can't be reached).
 *
 * Kuyash Place menu, transcribed from the printed menu (December 2026).
 * Prices are in Naira. Descriptions are left empty until the kitchen supplies them;
 * don't invent ingredients or serving details.
 *
 * `imageKey` doubles as the item's stable id (cart, wishlist) and as its key in
 * IMAGES.menu, so a photo dropped in public/images/menu/<imageKey>.jpg and registered
 * there shows up automatically.
 */

export const MENU_CATEGORIES: MenuCategory[] = [
  { label: "Rice",            slug: "rice",    emoji: "🍚" },
  { label: "Noodles & Pasta", slug: "pasta",   emoji: "🍝" },
  { label: "Soups",           slug: "soups",   emoji: "🍲" },
  { label: "Swallow",         slug: "swallow", emoji: "🥣" },
  { label: "Sauces & Stews",  slug: "sauces",  emoji: "🍛" },
  { label: "Chips",           slug: "chips",   emoji: "🍟" },
  { label: "Fresh Juice",     slug: "juice",   emoji: "🧃" },
];

export function formatNaira(amount: number): string {
  return `₦${amount.toLocaleString("en-NG")}`;
}

/** "Chicken n' Curry Sauce" → "chicken-n-curry-sauce" */
export function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function item(name: string, price: number, extra: Partial<MenuItem> = {}): MenuItem {
  return { name, description: "", price: formatNaira(price), imageKey: slugify(name), ...extra };
}

/** Fresh juices come in two bottle sizes at the same prices */
const JUICE_SIZES: MenuItemSize[] = [
  { label: "40cl", price: 3000 },
  { label: "70cl", price: 4500 },
];

function juice(name: string): MenuItem {
  return item(name, JUICE_SIZES[0].price, {
    description: "Freshly made. 40cl ₦3,000 · 70cl ₦4,500",
    sizes: JUICE_SIZES,
  });
}

export const MENU_ITEMS: MenuCatalog = {
  rice: [
    item("Special Fried Rice", 7000),
    item("Jambalaya Rice", 7000),
    item("Jollof Rice", 3000),
    item("Coconut Rice", 3000),
    item("Fried Rice", 3000),
    item("Native Rice", 4000),
    item("White Rice", 2000),
    item("White Rice & Beans", 3000),
    item("Ofada Rice", 2000),
  ],

  pasta: [
    item("Singapore Noodles", 5500),
    item("Jollof Pasta", 4000),
    item("Native Pasta", 4000),
    item("Stir-Fried Pasta", 5500),
  ],

  soups: [
    item("Egusi Soup", 3000),
    item("Vegetable Soup", 3000),
    item("Okra Soup", 3000),
    item("Ogbono Soup", 3000),
    item("Banga Soup with Catfish", 13500),
    item("Banga Soup with Croaker", 15000),
    item("Seafood Okra", 10000),
  ],

  swallow: [
    item("Poundo", 2000),
    item("Semo", 1500),
    item("Starch", 1500),
    item("Eba", 1000),
  ],

  sauces: [
    item("Chicken n' Curry Sauce", 5000),
    item("Chicken Sauce", 5000),
    item("Beef Sauce", 5000),
    item("Turkey Sauce", 6000),
    item("Fish Sauce", 5000),
    item("Egg Sauce", 3500),
    item("Ofada Sauce", 3000),
    item("Tomato Stew", 3000),
    item("Vegetable Sauce", 5000),
  ],

  chips: [
    item("Yam Chips", 3000),
    item("French Fries", 3000),
  ],

  juice: [
    juice("Beetvibe"),
    juice("Mixed Fruit"),
    juice("Cucu Cane"),
    juice("Strawcane"),
    juice("Zobocane"),
    juice("Tamarindo"),
    juice("Ginger Cane"),
    juice("Orangia Glow"),
  ],
};

/** Numeric price of a menu item (its first size, for items sold in sizes) */
export function menuItemPrice(menuItem: MenuItem): number {
  return menuItem.sizes?.[0].price ?? Number(menuItem.price.replace(/[^\d.]/g, ""));
}

/** Stable id for a menu item, shared by the cart, wishlist and menu selection */
export function menuItemId(menuItem: MenuItem): string {
  return menuItem.imageKey ?? slugify(menuItem.name);
}

/**
 * The cart line for a menu item. Items sold in sizes get one line per size
 * (e.g. "Beetvibe (70cl)"), defaulting to the first size.
 */
export function cartLineFor(menuItem: MenuItem, size: MenuItemSize | undefined = menuItem.sizes?.[0]) {
  const id = menuItemId(menuItem);
  return {
    id: size ? `${id}-${sizeSlug(size.label)}` : id,
    name: size ? `${menuItem.name} (${size.label})` : menuItem.name,
    description: menuItem.description,
    price: size?.price ?? menuItemPrice(menuItem),
    imageKey: menuItem.imageKey,
    ...(menuItem.image ? { image: menuItem.image } : {}),
  };
}

/** "40cl" → "40cl", "Large bowl" → "large-bowl": the size part of a cart line id */
export const sizeSlug = (label: string) => slugify(label);


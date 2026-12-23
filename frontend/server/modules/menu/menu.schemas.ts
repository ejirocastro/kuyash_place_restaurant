import { z } from "zod";
import { MENU_LIMITS } from "@/lib/menu";

const naira = z
  .number({ error: "Enter a price" })
  .int("Prices are in whole Naira")
  .min(1, "Enter a price")
  .max(MENU_LIMITS.maxPrice, "That price looks too high. Please check it.");

const text = (max: number, label: string) => z.string().trim().max(max, `${label} is too long (${max} characters at most)`);

export const dishSchema = z
  .object({
    name: text(80, "The name").min(2, "Enter the dish's name"),
    category: z.string().min(1, "Choose a category").max(80),
    description: text(500, "The description").default(""),
    price: naira.nullable().default(null),
    sizes: z
      .array(z.object({ label: text(20, "A size name").min(1, "Name every size, e.g. 40cl"), price: naira }))
      .min(2, "Add at least two sizes, or use one price")
      .max(MENU_LIMITS.maxSizes, `${MENU_LIMITS.maxSizes} sizes at most`)
      .nullable()
      .default(null),
  })
  .refine((dish) => (dish.price === null) !== (dish.sizes === null), { message: "Enter one price, or prices for each size" })
  .refine((dish) => !dish.sizes || new Set(dish.sizes.map((s) => s.label.toLowerCase())).size === dish.sizes.length, {
    message: "Each size needs a different name",
  });

export const categorySchema = z.object({
  label: text(40, "The name").min(2, "Enter the category's name"),
  emoji: text(16, "The icon").default("🍽️").transform((emoji) => emoji || "🍽️"),
  hidden: z.boolean().default(false),
});

export const soldOutSchema = z.object({ mode: z.enum(["today", "until_back", "available"]) });

export const reorderSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("categories"), order: z.array(z.string().max(80)).max(100) }),
  z.object({ kind: z.literal("dishes"), category: z.string().max(80), order: z.array(z.string().max(120)).max(500) }),
]);

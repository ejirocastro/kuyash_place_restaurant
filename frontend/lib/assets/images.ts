/**
 * Central image registry.
 *
 * HOW TO ADD AN IMAGE
 * -------------------
 * 1. Drop your file into /public/images/<section>/
 * 2. Add a key below pointing to that path (or a remote URL).
 * 3. Reference it anywhere via IMAGES.<key>
 *
 * Sections
 *   hero      – hero section backgrounds / feature shots
 *   menu      – individual dish photos (keyed to MenuItem.imageKey)
 *   brand     – logos, icons, og-images
 */

export const IMAGES = {
  // ── Hero ────────────────────────────────────────────────────────────────────
  hero: {
    /** Main food plate shown in the right panel */
    mainPlate: "/images/hero/main-plate.jpg",
    /** Floating tomato ingredient */
    tomato: "/images/hero/tomato.png",
    /** Floating garlic ingredient */
    garlic: "/images/hero/garlic.png",
  },

  // ── Menu ────────────────────────────────────────────────────────────────────
  // Keyed by the dish slug from lib/data/menu.ts. Dishes without an entry show a placeholder.
  // To add a photo: save public/images/menu/jollof-rice.jpg, then add
  //   "jollof-rice": "/images/menu/jollof-rice.jpg",
  menu: {} as Record<string, string>,

  // ── Academy ─────────────────────────────────────────────────────────────────
  academy: {
    chef: "/images/chef.png",
  },

  // ── Brand ───────────────────────────────────────────────────────────────────
  brand: {
    logo:   "/images/brand/kuyash.png",
    ogImage: "/images/brand/og-image.jpg",
  },
} as const;

export type ImageKey = string;

import "server-only";
import { MENU_LIMITS } from "@/lib/menu";
import { services } from "@/server/container";
import { readImage, readJson } from "@/server/http/request";
import { ok } from "@/server/http/responses";
import { route } from "@/server/http/route";
import { hasManagerSession } from "@/server/modules/staff/staff-session";
import { categorySchema, dishSchema, reorderSchema, soldOutSchema } from "./menu.schemas";
import { presentCategory, presentDish, presentStaffMenu } from "./menu.presenter";

type DishParams = { dishId: string };
type CategoryParams = { slug: string };

const menu = () => services().menu;

// A year: a new photo always gets a new address, so an old one never needs refreshing
const PHOTO_HEADERS = { "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" };

export const menuController = {
  /** GET /api/v1/menu — the menu as customers see it */
  publicMenu: route({ access: "public" }, async () => ok(await menu().publicMenu())),

  /** GET /api/v1/menu/photos/:photoId */
  photo: route<{ photoId: string }>({ access: "public" }, async ({ params }) => {
    const photo = await menu().photo(params.photoId);
    return new Response(new Uint8Array(photo.bytes), { headers: { ...PHOTO_HEADERS, "Content-Type": photo.contentType } });
  }),

  /** GET /api/v1/staff/menu — everything, for the menu editor */
  staffMenu: route({ access: "staff" }, async () =>
    ok(
      presentStaffMenu(await menu().staffView(), {
        canEdit: await hasManagerSession(),
        editingAvailable: services().managerAuth.isEnabled(),
      })
    )
  ),

  /** PUT /api/v1/staff/menu/dishes/:dishId/sold-out — any staff member */
  setSoldOut: route<DishParams>({ access: "staff" }, async ({ request, params }) => {
    const { mode } = await readJson(request, soldOutSchema);
    const by = (await hasManagerSession()) ? "manager" : "staff";
    return ok({ dish: presentDish(await menu().setSoldOut(params.dishId, mode, by)) });
  }),

  /** POST /api/v1/staff/menu/dishes */
  createDish: route({ access: "manager" }, async ({ request }) =>
    ok({ dish: presentDish(await menu().createDish(await readJson(request, dishSchema))) })
  ),

  /** PATCH /api/v1/staff/menu/dishes/:dishId */
  updateDish: route<DishParams>({ access: "manager" }, async ({ request, params }) =>
    ok({ dish: presentDish(await menu().updateDish(params.dishId, await readJson(request, dishSchema))) })
  ),

  /** DELETE /api/v1/staff/menu/dishes/:dishId */
  deleteDish: route<DishParams>({ access: "manager" }, async ({ params }) => {
    await menu().deleteDish(params.dishId);
    return ok({ ok: true });
  }),

  /** PUT /api/v1/staff/menu/dishes/:dishId/photo — the picture is the request body */
  setPhoto: route<DishParams>({ access: "manager" }, async ({ request, params }) => {
    const upload = await readImage(request, MENU_LIMITS.maxPhotoBytes, MENU_LIMITS.photoTypes);
    return ok({ dish: presentDish(await menu().setPhoto(params.dishId, upload)) });
  }),

  /** DELETE /api/v1/staff/menu/dishes/:dishId/photo */
  removePhoto: route<DishParams>({ access: "manager" }, async ({ params }) =>
    ok({ dish: presentDish(await menu().removePhoto(params.dishId)) })
  ),

  /** POST /api/v1/staff/menu/categories */
  createCategory: route({ access: "manager" }, async ({ request }) =>
    ok({ category: presentCategory(await menu().createCategory(await readJson(request, categorySchema))) })
  ),

  /** PATCH /api/v1/staff/menu/categories/:slug */
  updateCategory: route<CategoryParams>({ access: "manager" }, async ({ request, params }) =>
    ok({ category: presentCategory(await menu().updateCategory(params.slug, await readJson(request, categorySchema))) })
  ),

  /** DELETE /api/v1/staff/menu/categories/:slug */
  deleteCategory: route<CategoryParams>({ access: "manager" }, async ({ params }) => {
    await menu().deleteCategory(params.slug);
    return ok({ ok: true });
  }),

  /** PUT /api/v1/staff/menu/order — new order of categories, or of the dishes in one category */
  reorder: route({ access: "manager" }, async ({ request }) => {
    const input = await readJson(request, reorderSchema);
    if (input.kind === "categories") await menu().reorderCategories(input.order);
    else await menu().reorderDishes(input.category, input.order);
    return ok({ ok: true });
  }),
};

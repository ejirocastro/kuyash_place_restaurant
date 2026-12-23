import { menuController } from "@/server/modules/menu/menu.controller";

export const PATCH = menuController.updateCategory;
export const DELETE = menuController.deleteCategory;

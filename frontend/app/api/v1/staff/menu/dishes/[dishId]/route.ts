import { menuController } from "@/server/modules/menu/menu.controller";

export const PATCH = menuController.updateDish;
export const DELETE = menuController.deleteDish;

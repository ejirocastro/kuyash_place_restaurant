import { staffController } from "@/server/modules/staff/staff.controller";

export const POST = staffController.unlockManager;
export const DELETE = staffController.lockManager;

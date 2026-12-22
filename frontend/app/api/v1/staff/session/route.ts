import { staffController } from "@/server/modules/staff/staff.controller";

export const POST = staffController.signIn;
export const DELETE = staffController.signOut;

import { authController } from "@/server/modules/accounts/auth.controller";

export const GET = authController.current;
export const POST = authController.signIn;
export const DELETE = authController.signOut;

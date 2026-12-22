import { accountController } from "@/server/modules/accounts/account.controller";

export const GET = accountController.show;
export const PATCH = accountController.update;

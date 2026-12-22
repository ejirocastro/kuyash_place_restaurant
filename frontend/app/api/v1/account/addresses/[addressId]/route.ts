import { accountController } from "@/server/modules/accounts/account.controller";

export const PUT = accountController.updateAddress;
export const DELETE = accountController.removeAddress;

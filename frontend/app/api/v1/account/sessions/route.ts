import { accountController } from "@/server/modules/accounts/account.controller";

export const DELETE = accountController.signOutOtherDevices;

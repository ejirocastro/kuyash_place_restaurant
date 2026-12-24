import { accountController } from "@/server/modules/accounts/account.controller";

export const POST = accountController.resendEmailVerification;

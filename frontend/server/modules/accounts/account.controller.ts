import "server-only";
import { services } from "@/server/container";
import { RATE_LIMITS } from "@/server/http/rate-limits";
import { readJson, siteOrigin } from "@/server/http/request";
import { created, ok } from "@/server/http/responses";
import { customerRoute } from "@/server/http/route";
import { presentOrder } from "@/server/modules/orders/order.presenter";
import {
  addressSchema,
  changePasswordSchema,
  claimOrdersSchema,
  preferencesSchema,
  profileChangeSchema,
} from "./account.schemas";
import { presentAccount } from "./customer-session";

/** Everything here is for the signed-in customer's own account */
export const accountController = {
  /** GET /api/v1/account */
  show: customerRoute({}, async ({ customer }) => ok({ customer: presentAccount(customer) })),

  /**
   * PATCH /api/v1/account — name, phone, birthday, and email (needs the current password; a new
   * address is held as pending until the link sent to it is opened)
   */
  update: customerRoute({ rateLimit: RATE_LIMITS.passwordCheck }, async ({ request, customer }) => {
    const change = await readJson(request, profileChangeSchema);
    const updated = await services().customers.updateProfile(customer, change, siteOrigin(request));
    return ok({ customer: presentAccount(updated) });
  }),

  /** POST /api/v1/account/email-verification — sends a new confirmation link */
  resendEmailVerification: customerRoute({ rateLimit: RATE_LIMITS.resendEmailVerification }, async ({ request, customer }) => {
    await services().emailVerification.resend(customer, siteOrigin(request));
    return ok({ ok: true });
  }),

  /** DELETE /api/v1/account/email-change — keeps the current address and drops the pending one */
  cancelEmailChange: customerRoute({}, async ({ customer }) => {
    return ok({ customer: presentAccount(await services().emailVerification.cancelChange(customer)) });
  }),

  /** PUT /api/v1/account/password — signs out every other device */
  changePassword: customerRoute({ rateLimit: RATE_LIMITS.passwordCheck }, async ({ request, customer, token }) => {
    const { currentPassword, newPassword } = await readJson(request, changePasswordSchema);
    await services().auth.changePassword(customer, currentPassword, newPassword, token);
    return ok({ ok: true });
  }),

  /** DELETE /api/v1/account/sessions — sign out every other device */
  signOutOtherDevices: customerRoute({}, async ({ customer, token }) => {
    await services().auth.signOutOtherDevices(customer.id, token);
    return ok({ ok: true });
  }),

  /** POST /api/v1/account/addresses */
  addAddress: customerRoute({}, async ({ request, customer }) => {
    const updated = await services().customers.addAddress(customer, await readJson(request, addressSchema));
    return created({ customer: presentAccount(updated) });
  }),

  /** PUT /api/v1/account/addresses/:addressId */
  updateAddress: customerRoute<{ addressId: string }>({}, async ({ request, params, customer }) => {
    const input = await readJson(request, addressSchema);
    return ok({ customer: presentAccount(await services().customers.updateAddress(customer, params.addressId, input)) });
  }),

  /** DELETE /api/v1/account/addresses/:addressId */
  removeAddress: customerRoute<{ addressId: string }>({}, async ({ params, customer }) => {
    return ok({ customer: presentAccount(await services().customers.removeAddress(customer, params.addressId)) });
  }),

  /** PUT /api/v1/account/preferences */
  setPreferences: customerRoute({}, async ({ request, customer }) => {
    const updated = await services().customers.setPreferences(customer, await readJson(request, preferencesSchema));
    return ok({ customer: presentAccount(updated) });
  }),

  /** GET /api/v1/account/orders — orders placed while signed in, on any device */
  orders: customerRoute({}, async ({ customer }) => {
    return ok({ orders: (await services().orders.listForCustomer(customer.id)).map(presentOrder) });
  }),

  /** POST /api/v1/account/orders/claim — links guest orders saved on this device to the account */
  claimOrders: customerRoute({}, async ({ request, customer }) => {
    const { orderIds } = await readJson(request, claimOrdersSchema);
    await services().orders.claimForCustomer(orderIds, customer.id);
    return ok({ ok: true });
  }),
};

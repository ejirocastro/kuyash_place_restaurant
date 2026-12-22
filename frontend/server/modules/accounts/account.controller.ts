import "server-only";
import { services } from "@/server/container";
import { RATE_LIMITS } from "@/server/http/rate-limits";
import { readJson } from "@/server/http/request";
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
import { presentCustomer } from "./customer.presenter";

/** Everything here is for the signed-in customer's own account */
export const accountController = {
  /** GET /api/v1/account */
  show: customerRoute({}, async ({ customer }) => ok({ customer: presentCustomer(customer) })),

  /** PATCH /api/v1/account — name, email (needs the current password), phone, birthday */
  update: customerRoute({ rateLimit: RATE_LIMITS.passwordCheck }, async ({ request, customer }) => {
    const updated = await services().customers.updateProfile(customer, await readJson(request, profileChangeSchema));
    return ok({ customer: presentCustomer(updated) });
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
    return created({ customer: presentCustomer(updated) });
  }),

  /** PUT /api/v1/account/addresses/:addressId */
  updateAddress: customerRoute<{ addressId: string }>({}, async ({ request, params, customer }) => {
    const input = await readJson(request, addressSchema);
    return ok({ customer: presentCustomer(await services().customers.updateAddress(customer, params.addressId, input)) });
  }),

  /** DELETE /api/v1/account/addresses/:addressId */
  removeAddress: customerRoute<{ addressId: string }>({}, async ({ params, customer }) => {
    return ok({ customer: presentCustomer(await services().customers.removeAddress(customer, params.addressId)) });
  }),

  /** PUT /api/v1/account/preferences */
  setPreferences: customerRoute({}, async ({ request, customer }) => {
    const updated = await services().customers.setPreferences(customer, await readJson(request, preferencesSchema));
    return ok({ customer: presentCustomer(updated) });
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

import "server-only";
import { services } from "@/server/container";
import { RATE_LIMITS } from "@/server/http/rate-limits";
import { readJson, wantsArchive } from "@/server/http/request";
import { created, ok } from "@/server/http/responses";
import { route } from "@/server/http/route";
import { currentCustomer } from "@/server/modules/accounts/customer-session";
import { presentOrder } from "./order.presenter";
import { placeOrderSchema, staffOrderChangeSchema } from "./order.schemas";

export const orderController = {
  /** POST /api/v1/orders */
  place: route({ access: "public", rateLimit: RATE_LIMITS.placeOrder }, async ({ request }) => {
    const input = await readJson(request, placeOrderSchema);
    const signedIn = await currentCustomer();
    const order = await services().orders.place(input, signedIn?.customer.id ?? null);
    return created({ order: presentOrder(order) });
  }),

  /** GET /api/v1/orders/:id — the order number is the private link, so anyone holding it may look */
  show: route<{ id: string }>({ access: "public", rateLimit: RATE_LIMITS.viewOrder }, async ({ params }) => {
    const { orders, payments } = services();
    const order = await orders.get(params.id);
    return ok({ order: presentOrder(order), bank: payments.bankAccountFor(order) });
  }),

  /** GET /api/v1/staff/orders[?scope=archive] */
  list: route({ access: "staff" }, async ({ request }) => {
    const orders = await services().orders.list(wantsArchive(request) ? "archive" : "open");
    return ok({ orders: orders.map(presentOrder) });
  }),

  /** PATCH /api/v1/staff/orders/:id */
  update: route<{ id: string }>({ access: "staff" }, async ({ request, params }) => {
    const order = await services().orders.update(params.id, await readJson(request, staffOrderChangeSchema));
    return ok({ order: presentOrder(order) });
  }),
};

import "server-only";
import { services } from "@/server/container";
import { RATE_LIMITS } from "@/server/http/rate-limits";
import { readJson, siteOrigin } from "@/server/http/request";
import { ok, text } from "@/server/http/responses";
import { route } from "@/server/http/route";
import { presentOrder } from "@/server/modules/orders/order.presenter";
import { startPaymentSchema, verifyPaymentSchema } from "./payment.schemas";

export const paymentController = {
  /** POST /api/v1/orders/:id/payments — starts a card payment; answers with the page to pay on */
  start: route<{ id: string }>({ access: "public", rateLimit: RATE_LIMITS.payOrder }, async ({ request, params }) => {
    await readJson(request, startPaymentSchema);
    const { order, url } = await services().payments.startCardPayment(params.id, siteOrigin(request));
    return ok({ order: presentOrder(order), url });
  }),

  /** POST /api/v1/orders/:id/payments/verify — the customer is back from the payment page */
  verify: route<{ id: string }>({ access: "public", rateLimit: RATE_LIMITS.payOrder }, async ({ request, params }) => {
    const { reference } = await readJson(request, verifyPaymentSchema);
    return ok({ order: presentOrder(await services().payments.confirmCardPayment(params.id, reference)) });
  }),

  /** POST /api/v1/webhooks/paystack — signed by Paystack, so no rate limit or session */
  paystackWebhook: route({ access: "public" }, async ({ request }) => {
    await services().payments.handleWebhook(await request.text(), request.headers.get("x-paystack-signature"));
    return text("ok");
  }),
};

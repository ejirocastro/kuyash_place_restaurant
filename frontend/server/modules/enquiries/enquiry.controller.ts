import "server-only";
import { services } from "@/server/container";
import { RATE_LIMITS } from "@/server/http/rate-limits";
import { readJson, wantsArchive } from "@/server/http/request";
import { created, ok } from "@/server/http/responses";
import { route } from "@/server/http/route";
import { presentEnquiry } from "./enquiry.presenter";
import { staffEnquiryChangeSchema, submitEnquirySchema } from "./enquiry.schemas";

export const enquiryController = {
  /** POST /api/v1/enquiries — contact, catering, academy and newsletter forms */
  submit: route({ access: "public", rateLimit: RATE_LIMITS.sendEnquiry }, async ({ request }) => {
    await services().enquiries.submit(await readJson(request, submitEnquirySchema));
    return created({ ok: true });
  }),

  /** GET /api/v1/staff/enquiries[?scope=archive] */
  list: route({ access: "staff" }, async ({ request }) => {
    const enquiries = await services().enquiries.list(wantsArchive(request) ? "archive" : "inbox");
    return ok({ enquiries: enquiries.map(presentEnquiry) });
  }),

  /** PATCH /api/v1/staff/enquiries/:id */
  update: route<{ id: string }>({ access: "staff" }, async ({ request, params }) => {
    const { status } = await readJson(request, staffEnquiryChangeSchema);
    return ok({ enquiry: presentEnquiry(await services().enquiries.setStatus(params.id, status)) });
  }),
};

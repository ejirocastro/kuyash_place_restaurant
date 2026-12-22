import "server-only";
import { services } from "@/server/container";
import { ok } from "@/server/http/responses";
import { route } from "@/server/http/route";

export const staffActivityController = {
  /** GET /api/v1/staff/activity?after=<cursor> — alerts since the last check */
  feed: route({ access: "staff" }, async ({ request }) => {
    const after = new URL(request.url).searchParams.get("after");
    return ok(await services().staffActivity.feed(after));
  }),
};

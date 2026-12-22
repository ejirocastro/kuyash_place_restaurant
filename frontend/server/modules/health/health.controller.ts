import "server-only";
import { services } from "@/server/container";
import { route } from "@/server/http/route";

export const healthController = {
  /** GET /api/v1/health — 200 when the site can reach its database, 503 when it can't */
  check: route({ access: "public" }, async () => {
    const report = await services().health.check();
    return Response.json(report, { status: report.status === "ok" ? 200 : 503, headers: { "Cache-Control": "no-store" } });
  }),
};

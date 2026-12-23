import "server-only";
import { RATE_LIMITS } from "@/server/http/rate-limits";
import { readJson } from "@/server/http/request";
import { ok } from "@/server/http/responses";
import { route } from "@/server/http/route";
import { staffSignInSchema } from "./staff.schemas";
import { endManagerSession, endStaffSession, startManagerSession, startStaffSession } from "./staff-session";

export const staffController = {
  /** POST /api/v1/staff/session — sign in */
  signIn: route({ access: "public", rateLimit: RATE_LIMITS.staffSignIn }, async ({ request }) => {
    const { password } = await readJson(request, staffSignInSchema);
    await startStaffSession(password);
    return ok({ ok: true });
  }),

  /** DELETE /api/v1/staff/session — sign out */
  signOut: route({ access: "public" }, async () => {
    await endStaffSession();
    return ok({ ok: true });
  }),

  /** POST /api/v1/staff/manager-session — unlock menu editing with the manager password */
  unlockManager: route({ access: "staff", rateLimit: RATE_LIMITS.managerSignIn }, async ({ request }) => {
    const { password } = await readJson(request, staffSignInSchema);
    await startManagerSession(password);
    return ok({ ok: true });
  }),

  /** DELETE /api/v1/staff/manager-session — lock menu editing again */
  lockManager: route({ access: "public" }, async () => {
    await endManagerSession();
    return ok({ ok: true });
  }),
};

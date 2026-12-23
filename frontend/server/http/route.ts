import "server-only";
import { TooManyRequestsError } from "@/server/core/errors";
import { services } from "@/server/container";
import type { RateLimitRule } from "@/server/infrastructure/rate-limit/rate-limiter";
import { requireCustomer, type CurrentCustomer } from "@/server/modules/accounts/customer-session";
import { requireManagerSession, requireStaffSession } from "@/server/modules/staff/staff-session";
import { callerAddress } from "./request";
import { errorResponse } from "./responses";

export interface RoutePolicy {
  /** Who may call it. Staff routes need a signed-in member of staff; manager routes also the manager password. */
  access: "public" | "staff" | "manager";
  rateLimit?: RateLimitRule;
}

export interface RouteInput<P> {
  request: Request;
  params: P;
}

type Params = Record<string, string>;

/**
 * Builds a Next.js route handler that runs every request through the same steps:
 * rate limit → access check → handler, with any error turned into a JSON response.
 * Route files stay one line; the work happens in each module's controller.
 */
export function route<P extends Params = Params>(
  policy: RoutePolicy,
  handler: (input: RouteInput<P>) => Promise<Response>
) {
  return async (request: Request, context: { params: Promise<P> }): Promise<Response> => {
    try {
      if (policy.rateLimit && !(await services().rateLimiter.consume(policy.rateLimit, callerAddress(request)))) {
        throw new TooManyRequestsError("Too many attempts. Please wait a few minutes and try again.");
      }
      if (policy.access === "staff") await requireStaffSession();
      if (policy.access === "manager") await requireManagerSession();
      return await handler({ request, params: await context.params });
    } catch (err) {
      return errorResponse(err);
    }
  };
}

/** A route for signed-in customers: the handler also receives the customer and their session token */
export function customerRoute<P extends Params = Params>(
  policy: Omit<RoutePolicy, "access">,
  handler: (input: RouteInput<P> & CurrentCustomer) => Promise<Response>
) {
  return route<P>({ ...policy, access: "public" }, async (input) => handler({ ...input, ...(await requireCustomer()) }));
}

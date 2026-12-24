import "server-only";
import { services } from "@/server/container";
import { RATE_LIMITS } from "@/server/http/rate-limits";
import { readJson, siteOrigin } from "@/server/http/request";
import { created, ok } from "@/server/http/responses";
import { route } from "@/server/http/route";
import {
  emailVerificationSchema,
  passwordResetRequestSchema,
  passwordResetSchema,
  registerSchema,
  signInSchema,
} from "./account.schemas";
import { clearSessionCookie, currentCustomer, presentAccount, sessionToken, setSessionCookie } from "./customer-session";

const userAgent = (request: Request) => request.headers.get("user-agent") ?? "";

export const authController = {
  /** POST /api/v1/auth/register — creates the account and signs it in */
  register: route({ access: "public", rateLimit: RATE_LIMITS.register }, async ({ request }) => {
    const { customer, session } = await services().auth.register(await readJson(request, registerSchema), userAgent(request));
    await setSessionCookie(session);
    await services().emailVerification.sendAfterSignUp(customer, siteOrigin(request));
    return created({ customer: presentAccount(customer) });
  }),

  /** POST /api/v1/auth/session — sign in */
  signIn: route({ access: "public", rateLimit: RATE_LIMITS.signIn }, async ({ request }) => {
    const { customer, session } = await services().auth.signIn(await readJson(request, signInSchema), userAgent(request));
    await setSessionCookie(session);
    return ok({ customer: presentAccount(customer) });
  }),

  /** GET /api/v1/auth/session — who is signed in on this browser, if anyone */
  current: route({ access: "public" }, async () => {
    const signedIn = await currentCustomer();
    return ok({ customer: signedIn ? presentAccount(signedIn.customer) : null });
  }),

  /** DELETE /api/v1/auth/session — sign out this browser */
  signOut: route({ access: "public" }, async () => {
    await services().auth.signOut(await sessionToken());
    await clearSessionCookie();
    return ok({ ok: true });
  }),

  /** POST /api/v1/auth/password-reset — emails a reset link (same reply whether or not the account exists) */
  requestPasswordReset: route({ access: "public", rateLimit: RATE_LIMITS.passwordResetRequest }, async ({ request }) => {
    const { email } = await readJson(request, passwordResetRequestSchema);
    await services().passwordResets.request(email, siteOrigin(request));
    return ok({ ok: true });
  }),

  /** POST /api/v1/auth/password-reset/confirm — sets the new password and signs in */
  resetPassword: route({ access: "public", rateLimit: RATE_LIMITS.passwordReset }, async ({ request }) => {
    const { token, password } = await readJson(request, passwordResetSchema);
    const { customer, session } = await services().passwordResets.reset(token, password, userAgent(request));
    await setSessionCookie(session);
    return ok({ customer: presentAccount(customer) });
  }),

  /** POST /api/v1/auth/email-verification — opens a confirm-your-email link (no sign-in needed) */
  confirmEmail: route({ access: "public", rateLimit: RATE_LIMITS.confirmEmail }, async ({ request }) => {
    const { token } = await readJson(request, emailVerificationSchema);
    return ok(await services().emailVerification.confirm(token));
  }),
};

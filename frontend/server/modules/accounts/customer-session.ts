import "server-only";
import { cookies } from "next/headers";
import { config } from "@/server/config/env";
import { UnauthorizedError } from "@/server/core/errors";
import { services } from "@/server/container";
import type { IssuedSession } from "./authentication.service";
import type { Customer } from "./customer.entity";
import { presentCustomer } from "./customer.presenter";

/**
 * Keeps the customer's session in an httpOnly cookie. SameSite=Lax keeps customers signed in when
 * they arrive from a link (an email, the payment page); the API also requires JSON bodies, which
 * other sites can't send, so cross-site requests can't act for them.
 */

const COOKIE = "kuyash_session";

export interface CurrentCustomer {
  customer: Customer;
  token: string;
}

export async function setSessionCookie(session: IssuedSession): Promise<void> {
  (await cookies()).set(COOKIE, session.token, {
    httpOnly: true,
    secure: config().isProduction,
    sameSite: "lax",
    path: "/",
    maxAge: session.maxAgeSeconds,
  });
}

export async function clearSessionCookie(): Promise<void> {
  (await cookies()).delete(COOKIE);
}

export async function sessionToken(): Promise<string | undefined> {
  return (await cookies()).get(COOKIE)?.value;
}

/** The signed-in customer, or null for guests */
export async function currentCustomer(): Promise<CurrentCustomer | null> {
  const token = await sessionToken();
  const customer = await services().auth.resolve(token);
  return customer && token ? { customer, token } : null;
}

export async function requireCustomer(): Promise<CurrentCustomer> {
  const current = await currentCustomer();
  if (!current) throw new UnauthorizedError("Please sign in to continue.");
  return current;
}

/** The customer as the pages and the API show them */
export function presentAccount(customer: Customer) {
  return presentCustomer(customer, services().emailVerification.available);
}

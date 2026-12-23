import "server-only";
import { cookies } from "next/headers";
import { config } from "@/server/config/env";
import { ForbiddenError, UnauthorizedError } from "@/server/core/errors";
import { services } from "@/server/container";

/**
 * Keeps the staff session in an httpOnly cookie, and the manager session (menu editing) in a second
 * one. A manager session only counts alongside a staff session. Used by the staff API and pages.
 */

const COOKIE = "kuyash_staff";
const MANAGER_COOKIE = "kuyash_manager";

async function setSessionCookie(name: string, session: { token: string; maxAgeSeconds: number }): Promise<void> {
  (await cookies()).set(name, session.token, {
    httpOnly: true,
    secure: config().isProduction,
    sameSite: "strict",
    path: "/",
    maxAge: session.maxAgeSeconds,
  });
}

export async function startStaffSession(password: string): Promise<void> {
  await setSessionCookie(COOKIE, services().staffAuth.signIn(password));
}

/** Signing out of the staff area also locks menu editing */
export async function endStaffSession(): Promise<void> {
  const jar = await cookies();
  jar.delete(COOKIE);
  jar.delete(MANAGER_COOKIE);
}

export async function startManagerSession(password: string): Promise<void> {
  await setSessionCookie(MANAGER_COOKIE, services().managerAuth.signIn(password));
}

export async function endManagerSession(): Promise<void> {
  (await cookies()).delete(MANAGER_COOKIE);
}

export async function hasManagerSession(): Promise<boolean> {
  return (await hasStaffSession()) && services().managerAuth.isValidSession((await cookies()).get(MANAGER_COOKIE)?.value);
}

export async function requireManagerSession(): Promise<void> {
  await requireStaffSession();
  if (!(await hasManagerSession())) throw new ForbiddenError("Only a manager can change the menu. Enter the manager password first.");
}

export async function hasStaffSession(): Promise<boolean> {
  return services().staffAuth.isValidSession((await cookies()).get(COOKIE)?.value);
}

export async function requireStaffSession(): Promise<void> {
  if (!(await hasStaffSession())) throw new UnauthorizedError("Please sign in again.");
}

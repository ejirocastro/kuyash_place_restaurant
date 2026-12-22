import "server-only";
import { cookies } from "next/headers";
import { config } from "@/server/config/env";
import { UnauthorizedError } from "@/server/core/errors";
import { services } from "@/server/container";

/** Keeps the staff session in an httpOnly cookie. Used by the staff API and the staff pages. */

const COOKIE = "kuyash_staff";

export async function startStaffSession(password: string): Promise<void> {
  const session = services().staffAuth.signIn(password);
  (await cookies()).set(COOKIE, session.token, {
    httpOnly: true,
    secure: config().isProduction,
    sameSite: "strict",
    path: "/",
    maxAge: session.maxAgeSeconds,
  });
}

export async function endStaffSession(): Promise<void> {
  (await cookies()).delete(COOKIE);
}

export async function hasStaffSession(): Promise<boolean> {
  return services().staffAuth.isValidSession((await cookies()).get(COOKIE)?.value);
}

export async function requireStaffSession(): Promise<void> {
  if (!(await hasStaffSession())) throw new UnauthorizedError("Please sign in again.");
}

import "server-only";
import { z } from "zod";
import { BUSINESS } from "@/lib/data/business";
import { AppError, ConfigurationError } from "@/server/core/errors";

// API answers are personal (orders, bookings) and change often, so nothing may cache them
const HEADERS = { "Cache-Control": "no-store" };

export const ok = (body: unknown) => Response.json(body, { status: 200, headers: HEADERS });

export const created = (body: unknown) => Response.json(body, { status: 201, headers: HEADERS });

export const text = (body: string, status = 200) => new Response(body, { status, headers: HEADERS });

/** Turns any thrown error into a JSON answer: { error, code }. `error` is safe to show customers. */
export function errorResponse(err: unknown): Response {
  if (err instanceof AppError) {
    return Response.json({ error: err.message, code: err.code }, { status: err.status, headers: HEADERS });
  }
  if (err instanceof z.ZodError) {
    return Response.json(
      { error: err.issues[0]?.message ?? "Please check the form and try again.", code: "VALIDATION_FAILED" },
      { status: 400, headers: HEADERS }
    );
  }
  if (err instanceof ConfigurationError) console.error(`Configuration problem: ${err.message}`);
  else console.error("Unexpected API error", err);
  return Response.json(
    {
      error: `We can't take this online right now. Please call us on ${BUSINESS.phones[0].display}.`,
      code: "SERVICE_UNAVAILABLE",
    },
    { status: 503, headers: HEADERS }
  );
}

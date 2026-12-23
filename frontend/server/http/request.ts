import "server-only";
import type { z } from "zod";
import { config } from "@/server/config/env";
import { PayloadTooLargeError, UnsupportedMediaTypeError, ValidationError } from "@/server/core/errors";

const MAX_BODY_CHARACTERS = 50_000;

/** Parses and validates a JSON body. Requiring the JSON content type also blocks cross-site form posts. */
export async function readJson<T extends z.ZodType>(request: Request, schema: T): Promise<z.infer<T>> {
  if (!request.headers.get("content-type")?.includes("application/json")) {
    throw new UnsupportedMediaTypeError("Expected JSON");
  }
  const text = await request.text();
  if (text.length > MAX_BODY_CHARACTERS) throw new PayloadTooLargeError("That request is too large.");
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    throw new ValidationError("Invalid request");
  }
  return schema.parse(body);
}

/**
 * Reads an uploaded image sent as the raw request body (Content-Type image/…). Browsers can't send
 * that type cross-site without asking first, so this can't be triggered from another website.
 */
export async function readImage(request: Request, maxBytes: number, types: readonly string[]): Promise<Buffer> {
  const type = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() ?? "";
  if (!types.includes(type)) throw new UnsupportedMediaTypeError("Please choose a JPEG, PNG or WebP picture.");
  const tooLarge = () => new PayloadTooLargeError(`That picture is too large. Please use one under ${Math.round(maxBytes / 1024 / 1024)} MB.`);
  if (Number(request.headers.get("content-length") ?? 0) > maxBytes) throw tooLarge();
  const bytes = Buffer.from(await request.arrayBuffer());
  if (bytes.length > maxBytes) throw tooLarge();
  if (bytes.length === 0) throw new ValidationError("That picture is empty. Please choose another.");
  return bytes;
}

/** Staff lists show current items unless ?scope=archive is asked for */
export const wantsArchive = (request: Request) => new URL(request.url).searchParams.get("scope") === "archive";

/** The caller's address. The last forwarded address is the one our own proxy added; earlier ones can be faked. */
export function callerAddress(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "local";
}

/** The address customers reach the site on: the configured one, else the one this request used */
export function siteOrigin(request: Request): string {
  const configured = config().siteUrl;
  if (configured) return configured;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const protocol = request.headers.get("x-forwarded-proto") ?? new URL(request.url).protocol.replace(":", "");
  return `${protocol}://${host}`;
}

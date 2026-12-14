import type { ImageLoaderProps } from "next/image";

/**
 * next/image loader for images.unsplash.com.
 * Unsplash's CDN (imgix) resizes and re-encodes on request, so each device gets a
 * right-sized WebP/AVIF without a round trip through the Next image optimizer.
 * Any w/q params already on `src` are replaced.
 */
export function unsplashLoader({ src, width, quality }: ImageLoaderProps): string {
  const url = new URL(src);
  url.searchParams.set("auto", "format");
  url.searchParams.set("fit", "crop");
  url.searchParams.set("w", String(width));
  url.searchParams.set("q", String(quality ?? 70));
  return url.toString();
}

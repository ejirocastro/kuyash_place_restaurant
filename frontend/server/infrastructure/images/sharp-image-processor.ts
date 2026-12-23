import "server-only";
import sharp from "sharp";
import { ValidationError } from "@/server/core/errors";
import type { ImageProcessor, StoredPhoto } from "@/server/modules/menu/photo-store";

const LONGEST_SIDE = 1200;
const SMALLEST_SIDE = 200;

/**
 * Prepares uploaded dish photos with sharp: turned the right way up, at most 1200 px, saved as WebP.
 * Re-encoding drops all metadata, including the GPS location phones add to photos.
 */
export class SharpImageProcessor implements ImageProcessor {
  async dishPhoto(upload: Buffer): Promise<StoredPhoto> {
    let image: ReturnType<typeof sharp>;
    let meta: Awaited<ReturnType<ReturnType<typeof sharp>["metadata"]>>;
    try {
      // limitInputPixels refuses images built to exhaust memory
      image = sharp(upload, { limitInputPixels: 60_000_000, failOn: "error" });
      meta = await image.metadata();
    } catch {
      throw new ValidationError("That file isn't a photo we can use. Please choose a JPEG, PNG or WebP picture.");
    }
    if (!meta.format || !["jpeg", "png", "webp"].includes(meta.format)) {
      throw new ValidationError("Please choose a JPEG, PNG or WebP picture.");
    }
    if (Math.min(meta.width ?? 0, meta.height ?? 0) < SMALLEST_SIDE) {
      throw new ValidationError(`That picture is too small. Please use one at least ${SMALLEST_SIDE} pixels on each side.`);
    }
    try {
      const bytes = await image
        .rotate()
        .resize({ width: LONGEST_SIDE, height: LONGEST_SIDE, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 80 })
        .toBuffer();
      return { bytes, contentType: "image/webp" };
    } catch {
      throw new ValidationError("We couldn't read that picture. Please try another one.");
    }
  }
}

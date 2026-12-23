"use client";

import { useState } from "react";
import Image from "next/image";
import { IMAGES, type ImageKey } from "@/lib/assets/images";

interface DishImageProps {
  imageKey?: string;
  /** Photo uploaded by staff; takes priority over the built-in image for imageKey */
  src?: string;
  alt: string;
  sizes?: string;
  /** Tailwind text-size class(es) for the 🍽️ placeholder, e.g. "text-2xl sm:text-3xl" */
  placeholderClassName?: string;
}

/**
 * Dish photo: the one staff uploaded, else the one in the central image registry (IMAGES.menu).
 * Renders with `fill`, so the parent must be `relative` with a size.
 * Falls back to a placeholder when there's no key, no registered path, or the file fails to load.
 */
export default function DishImage({ imageKey, src: uploaded, alt, sizes = "160px", placeholderClassName = "text-3xl" }: DishImageProps) {
  // Remembers which picture failed, so a new photo gets its own chance to load
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const src = uploaded ?? (imageKey ? IMAGES.menu[imageKey as ImageKey] : undefined);

  if (!src || failedSrc === src) {
    return (
      <div className={`absolute inset-0 flex items-center justify-center ${placeholderClassName}`} aria-hidden>
        🍽️
      </div>
    );
  }

  return <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" onError={() => setFailedSrc(src)} />;
}

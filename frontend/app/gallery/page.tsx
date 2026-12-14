import { pageMetadata } from "@/lib/seo";
import GalleryPageClient from "./GalleryPageClient";

export const metadata = pageMetadata({
  title: "Gallery",
  description: "Photos of the food, dining room and events at Kuyash Place.",
  path: "/gallery",
});

export default function Page() {
  return <GalleryPageClient />;
}

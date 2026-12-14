import { pageMetadata } from "@/lib/seo";
import WishlistPageClient from "./WishlistPageClient";

export const metadata = pageMetadata({
  title: "My Wishlist",
  description: "Dishes you've saved for later.",
  path: "/wishlist",
  noIndex: true,
});

export default function Page() {
  return <WishlistPageClient />;
}

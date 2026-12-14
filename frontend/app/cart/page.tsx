import { pageMetadata } from "@/lib/seo";
import CartPageClient from "./CartPageClient";

export const metadata = pageMetadata({
  title: "Your Cart",
  description: "Review the dishes in your cart before checkout.",
  path: "/cart",
  noIndex: true,
});

export default function Page() {
  return <CartPageClient />;
}

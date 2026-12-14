import { pageMetadata } from "@/lib/seo";
import CheckoutPageClient from "./CheckoutPageClient";

export const metadata = pageMetadata({
  title: "Checkout",
  description: "Enter your delivery and payment details to place your order.",
  path: "/checkout",
  noIndex: true,
});

export default function Page() {
  return <CheckoutPageClient />;
}

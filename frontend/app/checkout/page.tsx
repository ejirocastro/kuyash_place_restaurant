import { connection } from "next/server";
import { pageMetadata } from "@/lib/seo";
import { services } from "@/server/container";
import CheckoutPageClient from "./CheckoutPageClient";

export const metadata = pageMetadata({
  title: "Checkout",
  description: "Enter your delivery and payment details to place your order.",
  path: "/checkout",
  noIndex: true,
});

export default async function Page() {
  await connection(); // read the payment settings per request, not when the site is built
  return <CheckoutPageClient paymentMethods={services().paymentOptions.available()} />;
}

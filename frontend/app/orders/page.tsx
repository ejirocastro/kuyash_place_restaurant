import { pageMetadata } from "@/lib/seo";
import OrdersPageClient from "./OrdersPageClient";

export const metadata = pageMetadata({
  title: "Order History",
  description: "Your past and current Kuyash Place orders.",
  path: "/orders",
  noIndex: true,
});

export default function Page() {
  return <OrdersPageClient />;
}

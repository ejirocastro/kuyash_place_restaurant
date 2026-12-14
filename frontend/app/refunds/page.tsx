import { pageMetadata } from "@/lib/seo";
import RefundPolicyPageClient from "./RefundPolicyPageClient";

export const metadata = pageMetadata({
  title: "Refund & Cancellation Policy",
  description: "When orders and reservations can be cancelled, and how refunds work.",
  path: "/refunds",
});

export default function Page() {
  return <RefundPolicyPageClient />;
}

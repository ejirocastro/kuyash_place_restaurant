import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import OrderTrackingPageClient from "./OrderTrackingPageClient";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return pageMetadata({
    title: `Order ${id}`,
    description: "Track the status of your Kuyash Place order.",
    path: `/orders/${id}`,
    noIndex: true,
  });
}

export default function Page() {
  return <OrderTrackingPageClient />;
}

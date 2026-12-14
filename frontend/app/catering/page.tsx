import { pageMetadata } from "@/lib/seo";
import CateringPageClient from "./CateringPageClient";

export const metadata = pageMetadata({
  title: "Catering",
  description: "Catering packages and quote requests for weddings, corporate events and private parties.",
  path: "/catering",
});

export default function Page() {
  return <CateringPageClient />;
}

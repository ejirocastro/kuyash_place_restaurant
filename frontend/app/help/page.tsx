import { pageMetadata } from "@/lib/seo";
import HelpPageClient from "./HelpPageClient";

export const metadata = pageMetadata({
  title: "Help Centre",
  description: "Answers to common questions about ordering, delivery, payment, reservations and rewards.",
  path: "/help",
});

export default function Page() {
  return <HelpPageClient />;
}

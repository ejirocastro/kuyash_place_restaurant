import { pageMetadata } from "@/lib/seo";
import ContactPageClient from "./ContactPageClient";

export const metadata = pageMetadata({
  title: "Contact Us",
  description: "Send Kuyash Place a message, find directions and read answers to common questions.",
  path: "/contact",
});

export default function Page() {
  return <ContactPageClient />;
}

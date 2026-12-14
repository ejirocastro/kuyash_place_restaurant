import { pageMetadata } from "@/lib/seo";
import CookiePolicyPageClient from "./CookiePolicyPageClient";

export const metadata = pageMetadata({
  title: "Cookie Policy",
  description: "How Kuyash Place uses cookies and how to manage them.",
  path: "/cookies",
});

export default function Page() {
  return <CookiePolicyPageClient />;
}

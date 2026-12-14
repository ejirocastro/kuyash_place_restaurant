import { pageMetadata } from "@/lib/seo";
import PrivacyPolicyPageClient from "./PrivacyPolicyPageClient";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description: "How Kuyash Place collects, uses and protects your personal information.",
  path: "/privacy",
});

export default function Page() {
  return <PrivacyPolicyPageClient />;
}

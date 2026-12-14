import { pageMetadata } from "@/lib/seo";
import AccessibilityPageClient from "./AccessibilityPageClient";

export const metadata = pageMetadata({
  title: "Accessibility Statement",
  description: "How Kuyash Place makes its website accessible, and how to report a problem.",
  path: "/accessibility",
});

export default function Page() {
  return <AccessibilityPageClient />;
}

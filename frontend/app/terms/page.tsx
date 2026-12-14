import { pageMetadata } from "@/lib/seo";
import TermsOfServicePageClient from "./TermsOfServicePageClient";

export const metadata = pageMetadata({
  title: "Terms of Service",
  description: "The terms that apply when you use the Kuyash Place website and services.",
  path: "/terms",
});

export default function Page() {
  return <TermsOfServicePageClient />;
}

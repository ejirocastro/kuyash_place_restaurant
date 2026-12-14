import { pageMetadata } from "@/lib/seo";
import AccountPageClient from "./AccountPageClient";

export const metadata = pageMetadata({
  title: "My Account",
  description: "Manage your Kuyash Place profile, addresses and preferences.",
  path: "/account",
  noIndex: true,
});

export default function Page() {
  return <AccountPageClient />;
}

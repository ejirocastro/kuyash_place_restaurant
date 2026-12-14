import { pageMetadata } from "@/lib/seo";
import MenuPageClient from "./MenuPageClient";

export const metadata = pageMetadata({
  title: "Menu",
  description: "Browse the Kuyash Place menu, see prices and order online.",
  path: "/menu",
});

export default function Page() {
  return <MenuPageClient />;
}

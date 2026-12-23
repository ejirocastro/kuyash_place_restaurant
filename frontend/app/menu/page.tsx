import { pageMetadata } from "@/lib/seo";
import { menuForPage } from "@/server/modules/menu/menu-page";
import MenuPageClient from "./MenuPageClient";

export const metadata = pageMetadata({
  title: "Menu",
  description: "Browse the Kuyash Place menu, see prices and order online.",
  path: "/menu",
});

// Staff change prices and mark dishes sold out, so the menu is read when the page is asked for
export const dynamic = "force-dynamic";

export default async function Page() {
  return <MenuPageClient menu={await menuForPage()} />;
}

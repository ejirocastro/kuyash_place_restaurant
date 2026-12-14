import { pageMetadata } from "@/lib/seo";
import AboutPageClient from "./AboutPageClient";

export const metadata = pageMetadata({
  title: "About Us",
  description: "The story, values and people behind Kuyash Place.",
  path: "/about",
});

export default function Page() {
  return <AboutPageClient />;
}

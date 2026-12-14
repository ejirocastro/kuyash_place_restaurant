import { pageMetadata } from "@/lib/seo";
import AcademyPageClient from "./AcademyPageClient";

export const metadata = pageMetadata({
  title: "Kuyash Academy",
  description: "Cooking, baking and restaurant courses taught by the Kuyash Place team.",
  path: "/academy",
});

export default function Page() {
  return <AcademyPageClient />;
}

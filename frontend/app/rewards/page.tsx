import { pageMetadata } from "@/lib/seo";
import RewardsPageClient from "./RewardsPageClient";

export const metadata = pageMetadata({
  title: "Kuyash Rewards",
  description: "Earn points on every order and redeem them for dishes, discounts and member perks.",
  path: "/rewards",
});

export default function Page() {
  return <RewardsPageClient />;
}

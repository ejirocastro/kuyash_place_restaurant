import { pageMetadata } from "@/lib/seo";
import { currentCustomer, presentAccount } from "@/server/modules/accounts/customer-session";
import AccountPageClient from "./AccountPageClient";
import AccountSignedOut from "./AccountSignedOut";

export const metadata = pageMetadata({
  title: "My Account",
  description: "Manage your Kuyash Place profile, addresses and preferences.",
  path: "/account",
  noIndex: true,
});

export default async function Page() {
  // If the database can't be reached, show the sign-in screen; signing in then explains the problem
  const signedIn = await currentCustomer().catch(() => null);
  if (!signedIn) return <AccountSignedOut />;
  return <AccountPageClient initialCustomer={presentAccount(signedIn.customer)} />;
}

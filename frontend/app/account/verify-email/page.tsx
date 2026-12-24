import { pageMetadata } from "@/lib/seo";
import VerifyEmailClient from "./VerifyEmailClient";

export const metadata = pageMetadata({
  title: "Confirm your email",
  description: "Confirm the email address for your Kuyash Place account.",
  path: "/account/verify-email",
  noIndex: true,
});

export default function Page() {
  return <VerifyEmailClient />;
}

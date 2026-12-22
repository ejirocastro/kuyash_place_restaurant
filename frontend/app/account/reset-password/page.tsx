import { pageMetadata } from "@/lib/seo";
import ResetPasswordClient from "./ResetPasswordClient";

export const metadata = pageMetadata({
  title: "Choose a new password",
  description: "Set a new password for your Kuyash Place account.",
  path: "/account/reset-password",
  noIndex: true,
});

export default function Page() {
  return <ResetPasswordClient />;
}

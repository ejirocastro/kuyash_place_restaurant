import QrCodesSheet from "@/components/features/staff/QrCodesSheet";
import { config } from "@/server/config/env";
import { services } from "@/server/container";

export const metadata = { title: "QR codes" };

export default function Page() {
  return <QrCodesSheet codes={services().tables.allCodes()} siteUrl={config().siteUrl} />;
}

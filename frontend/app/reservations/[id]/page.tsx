import { pageMetadata } from "@/lib/seo";
import ReservationPassClient from "./ReservationPassClient";

export const metadata = pageMetadata({
  title: "Your reservation",
  description: "Your table reservation at Kuyash Place.",
  path: "/reservations",
  noIndex: true,
});

export default async function Page({ params }: PageProps<"/reservations/[id]">) {
  return <ReservationPassClient id={(await params).id} />;
}

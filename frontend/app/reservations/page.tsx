import { pageMetadata } from "@/lib/seo";
import ReservationsPageClient from "./ReservationsPageClient";

export const metadata = pageMetadata({
  title: "Reserve a Table",
  description: "Book a table at Kuyash Place online: choose a date, time and party size.",
  path: "/reservations",
});

export default function Page() {
  return <ReservationsPageClient />;
}

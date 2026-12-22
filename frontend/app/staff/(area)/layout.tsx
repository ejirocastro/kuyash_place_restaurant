import { redirect } from "next/navigation";
import StaffNav from "@/components/features/staff/StaffNav";
import StaffAlerts from "@/components/features/staff/alerts/StaffAlerts";
import { hasStaffSession } from "@/server/modules/staff/staff-session";

/** Every page in here needs a signed-in member of staff. The staff API checks again on each request. */
export default async function Layout({ children }: { children: React.ReactNode }) {
  if (!(await hasStaffSession())) redirect("/staff/login");
  return (
    <div className="min-h-screen" style={{ background: "var(--off-white)" }}>
      <StaffNav />
      <StaffAlerts />
      <main className="container-custom py-6 sm:py-8">{children}</main>
    </div>
  );
}

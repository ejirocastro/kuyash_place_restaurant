import { redirect } from "next/navigation";
import StaffLogin from "@/components/features/staff/StaffLogin";
import { services } from "@/server/container";
import { hasStaffSession } from "@/server/modules/staff/staff-session";

export default async function Page() {
  if (await hasStaffSession()) redirect("/staff");
  return <StaffLogin configured={services().staffAuth.isEnabled()} />;
}

"use client";

import { usePathname } from "next/navigation";

/** Leaves the customer navbar, footer and chat out of the staff area */
export default function HideForStaff({ children }: { children: React.ReactNode }) {
  return usePathname().startsWith("/staff") ? null : children;
}

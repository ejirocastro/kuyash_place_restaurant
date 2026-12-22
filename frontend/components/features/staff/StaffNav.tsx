"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, ClipboardList, LogOut, Mail, QrCode, ScanLine } from "lucide-react";
import { api, endpoints } from "@/lib/api";

const LINKS = [
  { href: "/staff", label: "Orders", icon: ClipboardList },
  { href: "/staff/reservations", label: "Reservations", icon: CalendarDays },
  { href: "/staff/enquiries", label: "Enquiries", icon: Mail },
  { href: "/staff/scan", label: "Scan", icon: ScanLine },
  { href: "/staff/qr-codes", label: "QR codes", icon: QrCode },
];

export default function StaffNav() {
  const pathname = usePathname();
  const signOut = async () => {
    await api(endpoints.staff.session, { method: "DELETE" }).catch(() => {});
    window.location.assign("/staff/login");
  };

  return (
    <header className="sticky top-0 z-30 text-white print:hidden" style={{ background: "var(--black)" }}>
      <div className="container-custom flex items-center gap-2 sm:gap-6 h-16">
        <span className="hidden lg:block font-black text-lg shrink-0" style={{ fontFamily: "var(--font-playfair)" }}>Kuyash Place</span>
        <nav className="flex-1 flex justify-between sm:justify-start sm:gap-1" aria-label="Staff">
          {LINKS.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link key={href} href={href} aria-current={active ? "page" : undefined} aria-label={label}
                className={`flex items-center gap-2 px-3 py-3 rounded-lg text-sm font-semibold transition-colors ${active ? "bg-white/15" : "text-white/70 hover:text-white"}`}>
                <Icon className="w-5 h-5" />
                <span className="hidden md:inline">{label}</span>
              </Link>
            );
          })}
        </nav>
        <button onClick={signOut} aria-label="Sign out" className="p-3 text-white/70 hover:text-white">
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
}

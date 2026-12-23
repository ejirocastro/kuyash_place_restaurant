"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, ClipboardList, LogOut, Mail, QrCode, ScanLine, UtensilsCrossed, Volume2, VolumeX } from "lucide-react";
import type { StaffSection } from "@/lib/staff-activity";
import { useAlertsStore } from "./alerts/alertsStore";
import { playChime, unlockSound } from "./alerts/chime";
import { api, endpoints } from "@/lib/api";

const LINKS: { href: string; label: string; icon: typeof ClipboardList; section?: StaffSection }[] = [
  { href: "/staff", label: "Orders", icon: ClipboardList, section: "orders" },
  { href: "/staff/reservations", label: "Reservations", icon: CalendarDays, section: "reservations" },
  { href: "/staff/enquiries", label: "Enquiries", icon: Mail, section: "enquiries" },
  { href: "/staff/menu", label: "Menu", icon: UtensilsCrossed },
  { href: "/staff/scan", label: "Scan", icon: ScanLine },
  { href: "/staff/qr-codes", label: "QR codes", icon: QrCode },
];

export default function StaffNav() {
  const pathname = usePathname();
  const { unread, soundOn, setSoundOn } = useAlertsStore();
  const toggleSound = async () => {
    const on = !soundOn;
    setSoundOn(on);
    // A short sample, so staff know what to listen for and that the volume is up
    if (on && (await unlockSound())) playChime("order.placed");
  };
  const signOut = async () => {
    await api(endpoints.staff.session, { method: "DELETE" }).catch(() => {});
    window.location.assign("/staff/login");
  };

  return (
    <header className="sticky top-0 z-30 text-white print:hidden" style={{ background: "var(--black)" }}>
      <div className="container-custom flex items-center gap-2 sm:gap-6 h-16">
        <span className="hidden lg:block font-black text-lg shrink-0" style={{ fontFamily: "var(--font-playfair)" }}>Kuyash Place</span>
        <nav className="flex-1 flex justify-between sm:justify-start sm:gap-1" aria-label="Staff">
          {LINKS.map(({ href, label, icon: Icon, section }) => {
            const active = pathname === href;
            const count = section && !active ? unread[section] : 0;
            return (
              <Link key={href} href={href} aria-current={active ? "page" : undefined} aria-label={count ? `${label}, ${count} new` : label}
                className={`relative flex items-center gap-2 px-2 sm:px-3 py-3 rounded-lg text-sm font-semibold transition-colors ${active ? "bg-white/15" : "text-white/70 hover:text-white"}`}>
                <Icon className="w-5 h-5" />
                <span className="hidden lg:inline">{label}</span>
                {count > 0 && (
                  <span className="absolute top-1 right-0.5 lg:static min-w-5 h-5 px-1.5 rounded-full flex items-center justify-center text-[11px] font-bold text-white" style={{ background: "var(--red)" }}>
                    {count > 9 ? "9+" : count}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
        <button onClick={toggleSound} aria-label={soundOn ? "Alert sounds on. Turn off" : "Alert sounds off. Turn on"} aria-pressed={soundOn}
          title={soundOn ? "Alert sounds on" : "Alert sounds off"} className="p-2 sm:p-3 text-white/70 hover:text-white">
          {soundOn ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
        </button>
        <button onClick={signOut} aria-label="Sign out" className="p-2 sm:p-3 text-white/70 hover:text-white">
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
}

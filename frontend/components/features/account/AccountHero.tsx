"use client";

import { CalendarDays, LogOut, MapPin, ShoppingBag } from "lucide-react";
import type { CustomerProfile } from "@/lib/account";

interface AccountHeroProps {
  customer: CustomerProfile;
  /** Null while the orders load */
  orderCount: number | null;
  onSignOut: () => void;
}

export default function AccountHero({ customer, orderCount, onSignOut }: AccountHeroProps) {
  const firstName = customer.name.trim().split(/\s+/)[0];
  const stats = [
    { icon: ShoppingBag, label: "Orders", value: orderCount === null ? "–" : String(orderCount), color: "var(--red)" },
    { icon: MapPin, label: "Addresses", value: String(customer.addresses.length), color: "#10b981" },
    { icon: CalendarDays, label: "Member Since", value: String(new Date(customer.memberSince).getFullYear()), color: "#f59e0b" },
  ];

  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-0 opacity-5" style={{
        backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23000000\' fill-opacity=\'1\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")'
      }} />

      <div className="container-custom py-6 sm:py-8 relative">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 lg:gap-8">
          <div className="flex items-start justify-between gap-4 lg:block">
            <div className="min-w-0">
              <h1 className="font-black text-3xl sm:text-4xl mb-1 break-words" style={{ fontFamily: "var(--font-playfair)", color: "var(--black)" }}>
                Hello, {firstName}
              </h1>
              <p className="text-sm sm:text-base break-all" style={{ color: "var(--text-muted)" }}>
                {customer.email}
              </p>
            </div>
            <button
              onClick={onSignOut}
              className="lg:hidden shrink-0 mt-1 px-3 py-2 rounded-lg text-sm font-bold flex items-center gap-1.5 bg-white border"
              style={{ borderColor: "var(--gray-mid)", color: "var(--black)" }}
            >
              <LogOut className="w-4 h-4" /> Sign out
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-4 sm:flex sm:flex-wrap lg:flex-nowrap lg:items-center lg:gap-6">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="bg-white rounded-lg px-3 py-2 sm:px-4 sm:py-3 flex flex-col sm:flex-row items-start sm:items-center gap-1.5 sm:gap-3 min-w-0"
                  style={{ border: "1px solid var(--gray-mid)" }}
                >
                  <div
                    className="w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ background: `${stat.color}15` }}
                  >
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: stat.color }} />
                  </div>
                  <div className="text-left min-w-0">
                    <p className="font-black text-lg sm:text-xl leading-none mb-0.5" style={{ fontFamily: "var(--font-playfair)", color: "var(--black)" }}>
                      {stat.value}
                    </p>
                    <p className="text-[10px] sm:text-xs font-semibold leading-tight" style={{ color: "var(--text-muted)" }}>
                      {stat.label}
                    </p>
                  </div>
                </div>
              );
            })}
            <button
              onClick={onSignOut}
              className="hidden lg:flex px-4 py-3 rounded-lg text-sm font-bold items-center gap-2 bg-white border hover:opacity-80"
              style={{ borderColor: "var(--gray-mid)", color: "var(--black)" }}
            >
              <LogOut className="w-4 h-4" /> Sign out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

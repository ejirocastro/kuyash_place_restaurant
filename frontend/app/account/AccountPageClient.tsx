"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import AccountHero from "@/components/features/account/AccountHero";
import EmailVerificationBanner from "@/components/features/account/EmailVerificationBanner";
import ProfileSection from "@/components/features/account/ProfileSection";
import OrderHistorySection from "@/components/features/account/OrderHistorySection";
import AddressesSection from "@/components/features/account/AddressesSection";
import PreferencesSection from "@/components/features/account/PreferencesSection";
import type { CustomerProfile } from "@/lib/account";
import { api, endpoints, errorMessage } from "@/lib/api";
import { claimDeviceOrders, useAccountStore } from "@/lib/store/accountStore";
import type { HistoricalOrder } from "@/lib/store/orderHistoryStore";

type TabType = "profile" | "orders" | "addresses" | "preferences";

const TABS: { id: TabType; label: string }[] = [
  { id: "profile", label: "Profile" },
  { id: "orders", label: "Order History" },
  { id: "addresses", label: "Addresses" },
  { id: "preferences", label: "Preferences" },
];

export default function AccountPage({ initialCustomer }: { initialCustomer: CustomerProfile }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>("profile");
  const { customer: stored, status, update, signOut } = useAccountStore();
  const customer = stored ?? initialCustomer;
  const [orders, setOrders] = useState<HistoricalOrder[] | null>(null);
  const [ordersError, setOrdersError] = useState("");
  const mounted = useRef(false);

  // Share the server's answer with the navbar, then link this device's orders and load them all
  useEffect(() => {
    update(initialCustomer);
    mounted.current = true;
    claimDeviceOrders()
      .then(() => api<{ orders: HistoricalOrder[] }>(endpoints.account.orders))
      .then(({ orders }) => setOrders(orders))
      .catch((err) => setOrdersError(errorMessage(err)));
  }, [initialCustomer, update]);

  // Back from opening the confirmation link in another tab or app: show the confirmed address
  const waitingForLink = !customer.emailVerified || customer.pendingEmail !== null;
  useEffect(() => {
    if (!waitingForLink) return;
    const refresh = () => {
      if (document.visibilityState !== "visible") return;
      api<{ customer: CustomerProfile }>(endpoints.account.profile)
        .then(({ customer }) => update(customer))
        .catch(() => {});
    };
    document.addEventListener("visibilitychange", refresh);
    return () => document.removeEventListener("visibilitychange", refresh);
  }, [waitingForLink, update]);

  // Signed out (here or from the menu): show the signed-out page
  useEffect(() => {
    if (mounted.current && status === "ready" && !stored) router.refresh();
  }, [status, stored, router]);

  return (
    <div className="min-h-screen pt-20 sm:pt-24" style={{ background: "var(--gray-light)" }}>
      <AccountHero customer={customer} orderCount={orders?.length ?? null} onSignOut={signOut} />

      <div className="container-custom py-6 sm:py-8">
        <EmailVerificationBanner customer={customer} onUpdated={update} />

        {/* Tabs */}
        <div className="bg-white rounded-xl border p-2 mb-6 overflow-x-auto" style={{ borderColor: "var(--gray-mid)" }}>
          <div className="flex gap-2 min-w-fit" role="tablist" aria-label="Account sections">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="px-4 py-2.5 rounded-lg font-bold text-sm whitespace-nowrap transition-all"
                style={{
                  background: activeTab === tab.id ? "var(--red)" : "transparent",
                  color: activeTab === tab.id ? "white" : "var(--black)",
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <div role="tabpanel">
          {activeTab === "profile" && <ProfileSection customer={customer} onUpdated={update} onSignOut={signOut} />}
          {activeTab === "orders" && <OrderHistorySection orders={orders} error={ordersError} />}
          {activeTab === "addresses" && <AddressesSection customer={customer} onUpdated={update} />}
          {activeTab === "preferences" && <PreferencesSection customer={customer} onUpdated={update} />}
        </div>
      </div>
    </div>
  );
}

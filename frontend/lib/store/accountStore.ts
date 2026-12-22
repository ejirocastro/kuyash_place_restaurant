"use client";

import { useEffect } from "react";
import { create } from "zustand";
import type { CustomerProfile } from "@/lib/account";
import { api, endpoints } from "@/lib/api";
import { useOrderHistoryStore } from "./orderHistoryStore";

/**
 * Who is signed in on this browser. Not saved to localStorage: the session cookie is the source of
 * truth, and the server is asked once per page load.
 */
interface AccountStore {
  customer: CustomerProfile | null;
  /** "unknown" until the server has answered */
  status: "unknown" | "loading" | "ready";
  load: () => Promise<void>;
  /** After signing in or up: remember the customer and link this device's guest orders to them */
  signedIn: (customer: CustomerProfile) => void;
  /** After any change to the account */
  update: (customer: CustomerProfile) => void;
  signOut: () => Promise<void>;
}

/** Links guest orders saved on this device to the account, so they show on every device */
export function claimDeviceOrders(): Promise<void> {
  const orderIds = useOrderHistoryStore.getState().orders.map((o) => o.orderId).slice(0, 100);
  if (!orderIds.length) return Promise.resolve();
  return api(endpoints.account.claimOrders, { body: { orderIds } }).then(() => undefined, () => undefined);
}

export const useAccountStore = create<AccountStore>()((set, get) => ({
  customer: null,
  status: "unknown",

  load: async () => {
    if (get().status !== "unknown") return;
    set({ status: "loading" });
    try {
      const { customer } = await api<{ customer: CustomerProfile | null }>(endpoints.auth.session);
      set({ customer, status: "ready" });
    } catch {
      // Treat as signed out; the next page load asks again
      set({ customer: null, status: "ready" });
    }
  },

  signedIn: (customer) => {
    set({ customer, status: "ready" });
    void claimDeviceOrders();
  },

  update: (customer) => set({ customer, status: "ready" }),

  signOut: async () => {
    await api(endpoints.auth.session, { method: "DELETE" }).catch(() => {});
    set({ customer: null, status: "ready" });
  },
}));

/** The signed-in customer (null for guests), asking the server the first time it's needed */
export function useAccount() {
  const { customer, status, load } = useAccountStore();
  useEffect(() => {
    void load();
  }, [load]);
  return { customer, ready: status === "ready" };
}

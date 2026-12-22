"use client";

import { useCallback, useEffect, useState } from "react";
import { api, ApiRequestError, endpoints, errorMessage } from "@/lib/api";
import { useOrderHistoryStore, type HistoricalOrder } from "@/lib/store/orderHistoryStore";

export interface BankDetails {
  bankName: string;
  accountNumber: string;
  accountName: string;
}

const REFRESH_MS = 15_000;

/** An order from the server, refreshed while it's in progress and the page is visible */
export function useLiveOrder(orderId: string) {
  const [state, setState] = useState<{ order?: HistoricalOrder; bank: BankDetails | null; loading: boolean; error: string }>({
    bank: null, loading: true, error: "",
  });
  const syncOrders = useOrderHistoryStore((s) => s.syncOrders);

  const refresh = useCallback(async () => {
    try {
      const { order, bank } = await api<{ order: HistoricalOrder; bank: BankDetails | null }>(endpoints.order(orderId));
      setState({ order, bank, loading: false, error: "" });
      syncOrders([order]); // keeps My Orders on this device up to date
    } catch (err) {
      // A failed refresh keeps showing the last good copy
      const missing = err instanceof ApiRequestError && err.status === 404;
      setState((s) => ({ ...s, loading: false, error: missing ? "" : errorMessage(err) }));
    }
  }, [orderId, syncOrders]);

  const status = state.order?.status;
  const done = status === "delivered" || status === "cancelled";

  useEffect(() => {
    const first = setTimeout(refresh);
    return () => clearTimeout(first);
  }, [refresh]);

  useEffect(() => {
    if (done) return;
    const tick = () => { if (document.visibilityState === "visible") refresh(); };
    const timer = setInterval(tick, REFRESH_MS);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [done, refresh]);

  return { ...state, refresh };
}

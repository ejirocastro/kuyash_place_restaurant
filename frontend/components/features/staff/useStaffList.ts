"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiRequestError, api, endpoints, errorMessage, type StaffListName } from "@/lib/api";
import { ACTIVITY_EVENT } from "./alerts/alertsStore";

/** Loads a staff list and keeps it fresh while the page is visible */
export function useStaffList<T>(name: StaffListName, refreshMs = 10_000) {
  const [showOld, setShowOld] = useState(false);
  const [data, setData] = useState<{ old: boolean; items: T[] } | null>(null);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      const res = await api<Record<string, T[]>>(endpoints.staff.list(name, showOld));
      setData({ old: showOld, items: res[name] });
      setError("");
    } catch (err) {
      if (err instanceof ApiRequestError && err.status === 401) return window.location.assign("/staff/login");
      setError(errorMessage(err));
    }
  }, [name, showOld]);

  useEffect(() => {
    const first = setTimeout(refresh);
    const tick = () => { if (document.visibilityState === "visible") refresh(); };
    const timer = setInterval(tick, refreshMs);
    document.addEventListener("visibilitychange", tick);
    // An alert for this list: refresh now rather than at the next check
    const onActivity = (e: Event) => { if ((e as CustomEvent<string[]>).detail?.includes(name)) refresh(); };
    window.addEventListener(ACTIVITY_EVENT, onActivity);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
      window.removeEventListener(ACTIVITY_EVENT, onActivity);
    };
  }, [refresh, refreshMs, name]);

  const update = async (id: string, change: Record<string, string>) => {
    try {
      await api(endpoints.staff.item(name, id), { method: "PATCH", body: change });
    } catch (err) {
      setError(errorMessage(err));
      return;
    }
    await refresh();
  };

  // Don't show one tab's items under the other while it loads
  return { items: data?.old === showOld ? data.items : null, error, showOld, setShowOld, update };
}

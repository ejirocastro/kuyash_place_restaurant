"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { StaffActivity, StaffSection } from "@/lib/staff-activity";

const MAX_SHOWN = 20;

interface AlertsStore {
  /** Alerts on screen, newest first, until dismissed */
  shown: StaffActivity[];
  /** New items per staff page since it was last opened */
  unread: Record<StaffSection, number>;
  /** Saved on this device */
  soundOn: boolean;
  add: (events: StaffActivity[], currentSection: StaffSection | null) => void;
  dismiss: (id: string) => void;
  dismissAll: () => void;
  markRead: (section: StaffSection) => void;
  setSoundOn: (on: boolean) => void;
}

export const useAlertsStore = create<AlertsStore>()(
  persist(
    (set) => ({
      shown: [],
      unread: { orders: 0, reservations: 0, enquiries: 0 },
      soundOn: true,

      add: (events, currentSection) =>
        set((state) => {
          const unread = { ...state.unread };
          for (const e of events) if (e.section !== currentSection) unread[e.section] += 1;
          return { shown: [...[...events].reverse(), ...state.shown].slice(0, MAX_SHOWN), unread };
        }),
      dismiss: (id) => set((state) => ({ shown: state.shown.filter((e) => e.id !== id) })),
      dismissAll: () => set({ shown: [] }),
      markRead: (section) => set((state) => ({ unread: { ...state.unread, [section]: 0 } })),
      setSoundOn: (soundOn) => set({ soundOn }),
    }),
    // Only the sound choice is remembered; alerts start fresh on each visit. Loaded after the page
    // mounts (StaffAlerts calls rehydrate), so the first render matches the server's HTML.
    { name: "kuyash-staff-alerts", partialize: (state) => ({ soundOn: state.soundOn }), skipHydration: true }
  )
);

/** Which alert section a staff page shows, if any */
export function sectionOf(pathname: string): StaffSection | null {
  if (pathname === "/staff") return "orders";
  if (pathname.startsWith("/staff/reservations")) return "reservations";
  if (pathname.startsWith("/staff/enquiries")) return "enquiries";
  return null;
}

/** Boards listen for this to refresh straight away instead of waiting for their next check */
export const ACTIVITY_EVENT = "kuyash:staff-activity";

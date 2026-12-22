"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BellRing, CalendarDays, CreditCard, Mail, ShoppingBag, Volume2, X } from "lucide-react";
import { ApiRequestError, api, endpoints } from "@/lib/api";
import type { StaffActivity, StaffActivityKind } from "@/lib/staff-activity";
import { MOST_IMPORTANT, playChime, unlockSound } from "./chime";
import { ACTIVITY_EVENT, sectionOf, useAlertsStore } from "./alertsStore";

// Keeps checking while the tab is in the background. Browsers may slow background checks to about
// once a minute after a while; alerts still arrive, just later.
const CHECK_EVERY_MS = 10_000;
// Phones show one at a time so the page stays usable; wider screens show a few
const SHOW_AT_ONCE = 3;
const SHOW_ON_PHONE = 1;

const LOOK: Record<StaffActivityKind, { icon: typeof ShoppingBag; color: string }> = {
  "order.placed": { icon: ShoppingBag, color: "var(--red)" },
  "order.paid": { icon: CreditCard, color: "#059669" },
  "reservation.requested": { icon: CalendarDays, color: "#d97706" },
  "enquiry.received": { icon: Mail, color: "#2563eb" },
};

/** With several staff tabs open on one device, only the first to see an alert sounds it */
function claimOnThisDevice(events: StaffActivity[]): StaffActivity[] {
  try {
    const key = "kuyash-staff-alerted";
    const done = new Set<string>(JSON.parse(localStorage.getItem(key) ?? "[]"));
    const mine = events.filter((e) => !done.has(e.id));
    localStorage.setItem(key, JSON.stringify([...done, ...mine.map((e) => e.id)].slice(-200)));
    return mine;
  } catch {
    return events;
  }
}

const noSubscribe = () => () => {};
const readPermission = () => ("Notification" in window ? Notification.permission : "unsupported");

const timeOf = (iso: string) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

export default function StaffAlerts() {
  const pathname = usePathname();
  const router = useRouter();
  const section = sectionOf(pathname);
  const { shown, dismiss, dismissAll, markRead, soundOn } = useAlertsStore();
  const [audioReady, setAudioReady] = useState(false);
  // Read again after asking, by bumping this
  const [, setAsked] = useState(0);
  const permission = useSyncExternalStore(noSubscribe, readPermission, () => null);
  const [notNow, setNotNow] = useState(false);
  // The latest page and router, for the checking loop that runs for the whole visit
  const latest = useRef({ section, router });
  useEffect(() => {
    latest.current = { section, router };
  });

  // Saved sound choice, and sound unlocked by the first tap or key press (a browser rule)
  useEffect(() => {
    void useAlertsStore.persist.rehydrate();
    // On a finished tap, not on press: unlocking hides the banner, and moving the page while a finger
    // is still down would make that first tap miss the button under it
    const unlock = () => void unlockSound().then(setAudioReady);
    window.addEventListener("click", unlock);
    window.addEventListener("keydown", unlock);
    return () => {
      window.removeEventListener("click", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  // Opening a page clears its count in the menu
  useEffect(() => {
    if (section) markRead(section);
  }, [section, markRead]);

  useEffect(() => {
    let cursor: string | null = null;
    // Alerts are for what happens after the page opens; each check also repeats a short window before
    // its cursor (to catch late saves), which must not reach back before this point
    let openedAt: string | null = null;
    let stopped = false;
    let checking = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const seen = new Set<string>();
    let hiddenCount = 0;
    let savedTitle: string | null = null;
    let alertTitle = "";

    const announce = (fresh: StaffActivity[]) => {
      const { section: current, router: nav } = latest.current;
      useAlertsStore.getState().add(fresh, current);
      window.dispatchEvent(new CustomEvent(ACTIVITY_EVENT, { detail: [...new Set(fresh.map((e) => e.section))] }));

      const mine = claimOnThisDevice(fresh);
      if (mine.length) {
        if (useAlertsStore.getState().soundOn) playChime(MOST_IMPORTANT.find((k) => mine.some((e) => e.kind === k))!);
        navigator.vibrate?.([120, 60, 120]);
        if (document.hidden && readPermission() === "granted") {
          const list = mine.length > SHOW_AT_ONCE ? [{ ...mine[0], title: `${mine.length} new alerts`, detail: "Open the staff page to see them.", id: "summary" }] : mine;
          for (const e of list) {
            const note = new Notification(e.title, { body: e.detail, tag: e.id, icon: "/favicon.ico" });
            note.onclick = () => {
              window.focus();
              nav.push(e.link);
              note.close();
            };
          }
        }
      }

      if (document.hidden) {
        savedTitle ??= document.title;
        hiddenCount += fresh.length;
        alertTitle = `(${hiddenCount}) New activity · Kuyash Place`;
        document.title = alertTitle;
      }
    };

    const check = async () => {
      if (stopped || checking) return;
      checking = true;
      clearTimeout(timer);
      try {
        const feed = await api<{ events: StaffActivity[]; cursor: string }>(endpoints.staff.activity(cursor));
        cursor = feed.cursor;
        openedAt ??= feed.cursor;
        const fresh = feed.events.filter((e) => !seen.has(e.id) && e.at >= openedAt!);
        fresh.forEach((e) => seen.add(e.id));
        if (fresh.length && !stopped) announce(fresh);
      } catch (err) {
        // Signed out: the staff pages send people to sign in; stop checking
        if (err instanceof ApiRequestError && err.status === 401) stopped = true;
      }
      checking = false;
      if (!stopped) timer = setTimeout(check, CHECK_EVERY_MS);
    };

    const onVisibility = () => {
      if (document.visibilityState !== "visible") return;
      // Back on the page: put the title back (unless a board has changed it since) and check now
      if (savedTitle !== null && document.title === alertTitle) document.title = savedTitle;
      savedTitle = null;
      hiddenCount = 0;
      void check();
    };

    void check();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stopped = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const askPermission = async () => {
    await Notification.requestPermission().catch(() => {});
    setAsked((n) => n + 1);
  };

  const needsTap = soundOn && !audioReady;
  const offerNotifications = permission === "default" && !notNow;
  const visible = shown.slice(0, SHOW_AT_ONCE);

  return (
    <>
      {(needsTap || offerNotifications) && (
        <div className="print:hidden border-b text-sm" style={{ background: "#fffbeb", borderColor: "#fde68a", color: "#92400e" }}>
          <div className="container-custom py-2.5 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
            {needsTap && (
              <button onClick={() => void unlockSound().then(setAudioReady)} className="flex items-center gap-2 font-semibold text-left">
                <Volume2 className="w-4 h-4 shrink-0" /> Tap here (or anywhere) to turn on alert sounds
              </button>
            )}
            {offerNotifications && (
              <span className="flex flex-wrap items-center gap-x-3 gap-y-1 sm:ml-auto">
                <span className="flex items-center gap-2"><BellRing className="w-4 h-4 shrink-0" /> Show alerts when this tab isn&apos;t in front?</span>
                <span className="flex items-center gap-4 pl-6 sm:pl-0">
                  <button onClick={askPermission} className="font-bold underline underline-offset-2">Turn on</button>
                  <button onClick={() => setNotNow(true)} className="opacity-75">Not now</button>
                </span>
              </span>
            )}
          </div>
        </div>
      )}

      <div
        aria-live="polite"
        className="fixed z-50 bottom-4 left-4 right-4 sm:left-auto sm:w-96 flex flex-col gap-2 print:hidden"
      >
        {visible.map((e, i) => {
          const { icon: Icon, color } = LOOK[e.kind];
          return (
            <div
              key={e.id}
              role="status"
              className={`${i >= SHOW_ON_PHONE ? "hidden sm:flex" : "flex"} items-start gap-3 rounded-xl bg-white shadow-xl border-l-4 p-4 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2`}
              style={{ borderLeftColor: color, boxShadow: "0 10px 30px rgba(0,0,0,.15)" }}
            >
              <span className="mt-0.5 w-9 h-9 shrink-0 rounded-full flex items-center justify-center" style={{ background: `color-mix(in srgb, ${color} 12%, white)` }}>
                <Icon className="w-5 h-5" style={{ color }} />
              </span>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm" style={{ color: "var(--black)" }}>{e.title}</p>
                <p className="text-sm break-words" style={{ color: "var(--text-muted)" }}>{e.detail}</p>
                <div className="mt-2 flex items-center gap-3 text-xs">
                  <span style={{ color: "var(--text-muted)" }}>{timeOf(e.at)}</span>
                  {sectionOf(pathname) !== e.section && (
                    <Link href={e.link} onClick={() => dismiss(e.id)} className="font-bold underline underline-offset-2" style={{ color }}>
                      View
                    </Link>
                  )}
                </div>
              </div>
              <button onClick={() => dismiss(e.id)} aria-label={`Dismiss: ${e.title}`} className="-mr-1 -mt-1 w-8 h-8 shrink-0 rounded-full flex items-center justify-center hover:bg-gray-100">
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
        {shown.length > 1 && (
          <div className="flex items-center justify-end gap-3 text-xs font-semibold">
            {shown.length > SHOW_ON_PHONE && (
              <span className="sm:hidden px-3 py-1.5 rounded-full bg-black/80 text-white">+{shown.length - SHOW_ON_PHONE} more</span>
            )}
            {shown.length > SHOW_AT_ONCE && (
              <span className="hidden sm:inline px-3 py-1.5 rounded-full bg-black/80 text-white">+{shown.length - SHOW_AT_ONCE} more</span>
            )}
            <button onClick={dismissAll} className="px-3 py-1.5 rounded-full bg-white shadow border" style={{ borderColor: "var(--gray-mid)" }}>
              Dismiss all
            </button>
          </div>
        )}
      </div>
    </>
  );
}

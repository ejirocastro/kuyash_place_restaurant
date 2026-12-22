"use client";

import { useState } from "react";

export const card = "bg-white rounded-xl border p-4 sm:p-5";
export const border = { borderColor: "var(--gray-mid)" };
export const muted = { color: "var(--text-muted)" };

export const formatTime = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

interface BoardHeaderProps {
  title: string;
  current: string;
  old: string;
  showOld: boolean;
  onChange: (showOld: boolean) => void;
  error: string;
}

export function BoardHeader({ title, current, old, showOld, onChange, error }: BoardHeaderProps) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <h1 className="font-black text-2xl sm:text-3xl" style={{ fontFamily: "var(--font-playfair)" }}>{title}</h1>
        <div className="flex p-1 rounded-lg bg-white border" style={border}>
          {[current, old].map((label, i) => (
            <button key={label} onClick={() => onChange(i === 1)} aria-pressed={showOld === (i === 1)}
              className="px-4 py-2 rounded-md text-sm font-semibold"
              style={showOld === (i === 1) ? { background: "var(--black)", color: "white" } : muted}>
              {label}
            </button>
          ))}
        </div>
      </div>
      {error && <p role="alert" className="mb-4 p-4 rounded-lg text-sm font-semibold" style={{ background: "#fef2f2", color: "#991b1b" }}>{error}</p>}
    </>
  );
}

export function EmptyList({ loading, children }: { loading: boolean; children: React.ReactNode }) {
  return <p className="py-16 text-center text-sm" style={muted}>{loading ? "Loading…" : children}</p>;
}

interface ActionProps {
  onClick: () => Promise<void> | void;
  children: React.ReactNode;
  main?: boolean;
  /** Ask before doing it */
  confirm?: string;
}

export function Action({ onClick, children, main, confirm: question }: ActionProps) {
  const [busy, setBusy] = useState(false);
  return (
    <button
      disabled={busy}
      onClick={async () => {
        if (question && !window.confirm(question)) return;
        setBusy(true);
        await onClick();
        setBusy(false);
      }}
      className="px-4 py-2.5 rounded-lg text-sm font-bold disabled:opacity-50 hover:opacity-85"
      style={main ? { background: "var(--red)", color: "white" } : { border: "1px solid var(--gray-mid)", background: "white" }}
    >
      {children}
    </button>
  );
}

"use client";

import { useState, type FormEvent } from "react";
import { KeyRound, Lock } from "lucide-react";
import { api, endpoints, errorMessage } from "@/lib/api";
import { border, muted } from "../ui";

/** Shown to staff who haven't unlocked editing: sold-out switches still work for them */
export default function ManagerUnlock({ available, onUnlocked }: { available: boolean; onUnlocked: () => void }) {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api(endpoints.staff.managerSession, { body: { password } });
      setPassword("");
      onUnlocked();
    } catch (err) {
      setError(errorMessage(err));
    }
    setBusy(false);
  };

  return (
    <div className="bg-white rounded-xl border p-4 sm:p-5 mb-5 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5" style={border}>
      <div className="flex items-start gap-3 flex-1 min-w-0">
        <span className="w-9 h-9 shrink-0 rounded-full flex items-center justify-center" style={{ background: "var(--gray-light)" }}>
          <Lock className="w-4 h-4" />
        </span>
        <div className="text-sm">
          <p className="font-bold">Anyone can mark dishes sold out.</p>
          <p style={muted}>
            {available
              ? "To change dishes, prices, photos or categories, unlock editing with the manager password."
              : "Menu editing isn't set up yet. Whoever runs the website needs to set the manager password (MANAGER_PASSWORD)."}
          </p>
        </div>
      </div>
      {available &&
        (open ? (
          <form onSubmit={submit} className="flex flex-col gap-2 sm:w-80">
            <div className="flex gap-2">
              <input
                type="password"
                autoComplete="current-password"
                aria-label="Manager password"
                placeholder="Manager password"
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="flex-1 min-w-0 px-3 py-2.5 rounded-lg border text-base sm:text-sm"
                style={border}
              />
              <button disabled={busy || !password} className="px-4 py-2.5 rounded-lg text-sm font-bold text-white disabled:opacity-50" style={{ background: "var(--red)" }}>
                {busy ? "Checking…" : "Unlock"}
              </button>
            </div>
            {error && <p role="alert" className="text-sm font-semibold" style={{ color: "#b91c1c" }}>{error}</p>}
          </form>
        ) : (
          <button onClick={() => setOpen(true)} className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold border" style={border}>
            <KeyRound className="w-4 h-4" /> Unlock editing
          </button>
        ))}
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, endpoints, errorMessage } from "@/lib/api";

export default function StaffLogin({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api(endpoints.staff.session, { body: { password } });
      router.replace("/staff");
      router.refresh();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-4" style={{ background: "var(--off-white)" }}>
      <form onSubmit={submit} className="w-full max-w-sm bg-white rounded-xl border p-6 sm:p-8" style={{ borderColor: "var(--gray-mid)" }}>
        <h1 className="font-black text-2xl" style={{ fontFamily: "var(--font-playfair)" }}>Staff sign in</h1>
        {configured ? (
          <>
            <label htmlFor="staff-password" className="block text-sm font-semibold mt-6 mb-2">Password</label>
            <input id="staff-password" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border outline-none focus:border-red-500" style={{ borderColor: "var(--gray-mid)" }} />
            {error && <p role="alert" className="text-sm font-semibold mt-3" style={{ color: "var(--red-dark)" }}>{error}</p>}
            <button disabled={busy} className="w-full mt-5 py-3 rounded-lg font-bold text-sm text-white hover:opacity-90 disabled:opacity-60" style={{ background: "var(--red)" }}>
              {busy ? "Signing in…" : "Sign in"}
            </button>
          </>
        ) : (
          <p className="text-sm mt-3" style={{ color: "var(--text-muted)" }}>
            Set <code>STAFF_PASSWORD</code> (at least 10 characters) in the site&apos;s environment settings, then restart it.
          </p>
        )}
      </form>
    </main>
  );
}

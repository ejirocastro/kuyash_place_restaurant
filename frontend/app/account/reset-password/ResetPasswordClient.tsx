"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { KeyRound } from "lucide-react";
import { Button, Field, Notice } from "@/components/features/account/ui";
import { MIN_PASSWORD_LENGTH, type CustomerProfile } from "@/lib/account";
import { api, endpoints, errorMessage } from "@/lib/api";
import { useAccountStore } from "@/lib/store/accountStore";

// The token arrives after # in the email link, so it never reaches a server log or another site
const readToken = () => new URLSearchParams(window.location.hash.slice(1)).get("token") ?? "";
const noSubscribe = () => () => {};

export default function ResetPasswordClient() {
  const router = useRouter();
  const signedIn = useAccountStore((s) => s.signedIn);
  // null during server rendering and hydration
  const token = useSyncExternalStore(noSubscribe, readToken, () => null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < MIN_PASSWORD_LENGTH) return setError(`Use at least ${MIN_PASSWORD_LENGTH} characters.`);
    if (password !== confirm) return setError("The passwords don't match.");
    setSaving(true);
    setError("");
    try {
      const { customer } = await api<{ customer: CustomerProfile }>(endpoints.auth.passwordResetConfirm, { body: { token, password } });
      // Take the token out of the address bar and history before moving on
      window.history.replaceState(null, "", window.location.pathname);
      signedIn(customer);
      router.replace("/account");
      router.refresh();
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen pt-20 sm:pt-24" style={{ background: "var(--gray-light)" }}>
      <div className="container-custom py-10 sm:py-16">
        <div className="max-w-md mx-auto bg-white rounded-2xl border overflow-hidden" style={{ borderColor: "var(--gray-mid)" }}>
          <div className="h-1 w-full bg-red" />
          <div className="p-6 sm:p-8">
            <div className="w-12 h-12 mb-4 rounded-xl flex items-center justify-center" style={{ background: "rgba(217,4,41,0.1)" }}>
              <KeyRound className="w-6 h-6" style={{ color: "var(--red)" }} />
            </div>
            <h1 className="font-black text-2xl mb-1" style={{ fontFamily: "var(--font-playfair)", color: "var(--black)" }}>
              Choose a new password
            </h1>

            {token === null ? null : token ? (
              <>
                <p className="text-sm mb-6" style={{ color: "var(--text-muted)" }}>
                  You&apos;ll be signed in, and signed out on every other device.
                </p>
                <form onSubmit={submit} className="space-y-4" noValidate>
                  {error && <Notice tone="error">{error}</Notice>}
                  <Field label="New password" name="new-password" type="password" autoComplete="new-password" autoFocus
                    hint={`At least ${MIN_PASSWORD_LENGTH} characters`} value={password} onChange={(e) => setPassword(e.target.value)} />
                  <Field label="Confirm new password" name="confirm-password" type="password" autoComplete="new-password"
                    value={confirm} onChange={(e) => setConfirm(e.target.value)} />
                  <Button type="submit" disabled={saving} className="w-full">{saving ? "Saving…" : "Save and sign in"}</Button>
                </form>
              </>
            ) : (
              <>
                <p className="text-sm mb-6" style={{ color: "var(--text-muted)" }}>
                  This link is incomplete. Open the link from your email again, or ask for a new one from the sign-in screen
                  under &ldquo;Forgot password?&rdquo;.
                </p>
                <Link href="/account" className="inline-block px-6 py-3 rounded-full text-sm font-bold text-white" style={{ background: "var(--red)" }}>
                  Go to sign in
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

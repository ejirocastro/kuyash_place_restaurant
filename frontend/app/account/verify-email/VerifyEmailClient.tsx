"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, MailWarning } from "lucide-react";
import type { CustomerProfile } from "@/lib/account";
import { api, endpoints, errorMessage } from "@/lib/api";
import { useAccountStore } from "@/lib/store/accountStore";

type State =
  | { step: "checking" }
  | { step: "done"; email: string; changed: boolean }
  | { step: "failed"; message: string };

const INCOMPLETE =
  "This link is incomplete. Open the link from your email again, or sign in and ask for a new one from your account page.";

/**
 * Opened from the confirm-your-email link. The token is after # in the address, so it never
 * reaches a server log; it's sent with a POST, which link checkers in mail apps don't make.
 */
export default function VerifyEmailClient() {
  const [state, setState] = useState<State>({ step: "checking" });
  const checking = useRef(false);

  useEffect(() => {
    const check = (fromLoad: boolean) => {
      const token = new URLSearchParams(window.location.hash.slice(1)).get("token");
      // A later link opened in this same tab only changes the part after #, so it's picked up here
      if (!fromLoad && !token) return;
      if (checking.current) return;
      // Take the token out of the address bar and history either way
      window.history.replaceState(null, "", window.location.pathname);
      if (!token) {
        // Deferred so the page doesn't change state while it's still rendering
        queueMicrotask(() => setState({ step: "failed", message: INCOMPLETE }));
        return;
      }
      checking.current = true;
      setState({ step: "checking" });
      api<{ email: string; changed: boolean }>(endpoints.auth.emailVerification, { body: { token } })
        .then(({ email, changed }) => {
          setState({ step: "done", email, changed });
          // If this browser is signed in, show the confirmed address straight away
          api<{ customer: CustomerProfile }>(endpoints.account.profile)
            .then(({ customer }) => useAccountStore.getState().update(customer))
            .catch(() => {});
        })
        .catch((err) => setState({ step: "failed", message: errorMessage(err) }))
        .finally(() => {
          checking.current = false;
        });
    };
    check(true);
    const onHashChange = () => check(false);
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  return (
    <div className="min-h-screen pt-20 sm:pt-24" style={{ background: "var(--gray-light)" }}>
      <div className="container-custom py-10 sm:py-16">
        <div className="max-w-md mx-auto bg-white rounded-2xl border overflow-hidden" style={{ borderColor: "var(--gray-mid)" }}>
          <div className="h-1 w-full bg-red" />
          <div className="p-6 sm:p-8" aria-live="polite">
            {state.step === "checking" && (
              <div className="flex items-center gap-3 py-6">
                <Loader2 className="w-6 h-6 animate-spin" style={{ color: "var(--red)" }} />
                <p className="font-bold" style={{ color: "var(--black)" }}>Confirming your email…</p>
              </div>
            )}

            {state.step === "done" && (
              <>
                <div className="w-12 h-12 mb-4 rounded-xl flex items-center justify-center" style={{ background: "#ecfdf5" }}>
                  <CheckCircle2 className="w-6 h-6" style={{ color: "#059669" }} />
                </div>
                <h1 className="font-black text-2xl mb-2" style={{ fontFamily: "var(--font-playfair)", color: "var(--black)" }}>
                  {state.changed ? "Email changed" : "Email confirmed"}
                </h1>
                <p className="text-sm mb-6 break-words" style={{ color: "var(--text-muted)" }}>
                  {state.changed
                    ? <>Your account now uses <strong style={{ color: "var(--black)" }}>{state.email}</strong>. Use it next time you sign in.</>
                    : <>Thanks! <strong style={{ color: "var(--black)" }}>{state.email}</strong> is confirmed.</>}
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <Link href="/menu" className="flex-1 text-center px-6 py-3 rounded-full text-sm font-bold text-white" style={{ background: "var(--red)" }}>
                    Browse the menu
                  </Link>
                  <Link href="/account" className="flex-1 text-center px-6 py-3 rounded-full text-sm font-bold" style={{ background: "var(--gray-light)", color: "var(--black)" }}>
                    My account
                  </Link>
                </div>
              </>
            )}

            {state.step === "failed" && (
              <>
                <div className="w-12 h-12 mb-4 rounded-xl flex items-center justify-center" style={{ background: "rgba(217,4,41,0.1)" }}>
                  <MailWarning className="w-6 h-6" style={{ color: "var(--red)" }} />
                </div>
                <h1 className="font-black text-2xl mb-2" style={{ fontFamily: "var(--font-playfair)", color: "var(--black)" }}>
                  We couldn&apos;t confirm your email
                </h1>
                <p role="alert" className="text-sm mb-6" style={{ color: "var(--text-muted)" }}>{state.message}</p>
                <Link href="/account" className="inline-block px-6 py-3 rounded-full text-sm font-bold text-white" style={{ background: "var(--red)" }}>
                  Go to my account
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

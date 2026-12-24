"use client";

import { useState } from "react";
import { MailCheck } from "lucide-react";
import type { CustomerProfile } from "@/lib/account";
import { api, endpoints, errorMessage } from "@/lib/api";

interface EmailVerificationBannerProps {
  customer: CustomerProfile;
  onUpdated: (customer: CustomerProfile) => void;
}

/** Asks the customer to open the link we emailed, with a way to send it again */
export default function EmailVerificationBanner({ customer, onUpdated }: EmailVerificationBannerProps) {
  const [busy, setBusy] = useState<"send" | "cancel" | null>(null);
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  const pending = customer.pendingEmail;
  if (!customer.emailVerificationAvailable || (customer.emailVerified && !pending)) return null;
  const target = pending ?? customer.email;

  const resend = async () => {
    setBusy("send");
    setMessage(null);
    try {
      await api(endpoints.account.emailVerification, { method: "POST" });
      setMessage({ tone: "success", text: `Sent. Check ${target}, and the spam folder too.` });
    } catch (err) {
      setMessage({ tone: "error", text: errorMessage(err) });
    }
    setBusy(null);
  };

  const cancel = async () => {
    setBusy("cancel");
    setMessage(null);
    try {
      const { customer: updated } = await api<{ customer: CustomerProfile }>(endpoints.account.emailChange, { method: "DELETE" });
      onUpdated(updated);
    } catch (err) {
      setMessage({ tone: "error", text: errorMessage(err) });
    }
    setBusy(null);
  };

  return (
    <div className="mb-6 rounded-xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4" style={{ background: "#fffbeb", borderColor: "#fde68a" }}>
      <div className="flex items-start gap-3 flex-1 min-w-0">
        <MailCheck className="w-5 h-5 mt-0.5 shrink-0" style={{ color: "#b45309" }} />
        <div className="min-w-0 text-sm" style={{ color: "#78350f" }}>
          <p className="font-bold">{pending ? "Confirm your new email" : "Please confirm your email"}</p>
          <p className="break-words">
            {pending ? (
              <>We sent a link to <strong>{pending}</strong>. Until you open it, we&apos;ll keep using {customer.email}.</>
            ) : (
              <>We sent a link to <strong>{customer.email}</strong>. Open it to confirm it&apos;s yours, so you can get offers and reset your password safely.</>
            )}
          </p>
          {message && (
            <p role={message.tone === "error" ? "alert" : "status"} className="mt-1 font-semibold" style={{ color: message.tone === "error" ? "#b91c1c" : "#065f46" }}>
              {message.text}
            </p>
          )}
        </div>
      </div>
      <div className="flex gap-2 shrink-0">
        {pending && (
          <button
            type="button"
            onClick={cancel}
            disabled={busy !== null}
            className="flex-1 sm:flex-none px-4 py-2.5 rounded-lg text-sm font-bold bg-white border disabled:opacity-60"
            style={{ borderColor: "#fde68a", color: "#78350f" }}
          >
            {busy === "cancel" ? "Cancelling…" : "Keep old email"}
          </button>
        )}
        <button
          type="button"
          onClick={resend}
          disabled={busy !== null}
          className="flex-1 sm:flex-none px-4 py-2.5 rounded-lg text-sm font-bold text-white disabled:opacity-60"
          style={{ background: "#b45309" }}
        >
          {busy === "send" ? "Sending…" : "Send a new link"}
        </button>
      </div>
    </div>
  );
}

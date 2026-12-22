"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, CreditCard, Landmark } from "lucide-react";
import { api, endpoints, errorMessage } from "@/lib/api";
import type { HistoricalOrder } from "@/lib/store/orderHistoryStore";
import type { BankDetails } from "./useLiveOrder";

const money = (n: number) => `₦${n.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** What the customer still has to do to pay: finish a card payment, or make a bank transfer */
export default function PaymentPanel({ order, bank, onChange }: { order: HistoricalOrder; bank: BankDetails | null; onChange: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const checked = useRef(false);
  const cardDue = order.paymentMethod === "card" && order.paymentStatus === "unpaid";

  // Back from Paystack, which adds ?reference=… to the address
  useEffect(() => {
    const reference = new URLSearchParams(window.location.search).get("reference");
    if (!reference || !cardDue || checked.current) return;
    checked.current = true;
    api(endpoints.orderPaymentVerification(order.orderId), { body: { reference } })
      .then(onChange, (err) => setError(errorMessage(err)))
      .finally(() => window.history.replaceState(null, "", window.location.pathname));
  }, [cardDue, order.orderId, onChange]);

  if (order.paymentStatus === "paid") {
    return (
      <p className="flex items-center gap-2 rounded-xl px-5 py-4 text-sm font-semibold" style={{ background: "#ecfdf5", color: "#065f46" }}>
        <Check className="w-5 h-5" /> Payment received. Thank you!
      </p>
    );
  }

  const pay = async () => {
    setBusy(true);
    setError("");
    try {
      const { url } = await api<{ url?: string }>(endpoints.orderPayments(order.orderId), { body: {} });
      if (url) return window.location.assign(url);
      onChange();
    } catch (err) {
      setError(errorMessage(err));
    }
    setBusy(false);
  };

  const copyAccount = async () => {
    await navigator.clipboard?.writeText(bank!.accountNumber).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }, () => {});
  };

  if (cardDue) {
    return (
      <section className="bg-white rounded-xl border p-6" style={{ borderColor: "var(--gray-mid)" }}>
        <h2 className="flex items-center gap-2 font-bold text-base" style={{ color: "var(--black)" }}>
          <CreditCard className="w-5 h-5" style={{ color: "var(--red)" }} /> Payment needed
        </h2>
        <p className="text-sm mt-1 mb-4" style={{ color: "var(--text-muted)" }}>
          Pay {money(order.pricing.total)} on Paystack&apos;s secure page to complete your order.
        </p>
        {error && <p role="alert" className="text-sm font-semibold mb-3" style={{ color: "var(--red-dark)" }}>{error}</p>}
        <button onClick={pay} disabled={busy} className="w-full sm:w-auto px-8 py-3.5 rounded-full text-sm font-bold text-white hover:opacity-90 disabled:opacity-60" style={{ background: "var(--red)" }}>
          {busy ? "Opening Paystack…" : "Pay now"}
        </button>
      </section>
    );
  }

  if (!bank) return null;
  return (
    <section className="bg-white rounded-xl border p-6" style={{ borderColor: "var(--gray-mid)" }}>
      <h2 className="flex items-center gap-2 font-bold text-base" style={{ color: "var(--black)" }}>
        <Landmark className="w-5 h-5" style={{ color: "var(--red)" }} /> Transfer {money(order.pricing.total)}
      </h2>
      <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-sm items-center">
        <dt style={{ color: "var(--text-muted)" }}>Bank</dt>
        <dd className="font-semibold">{bank.bankName}</dd>
        <dt style={{ color: "var(--text-muted)" }}>Account</dt>
        <dd className="flex items-center gap-2 font-bold text-lg tracking-wide">
          {bank.accountNumber}
          <button onClick={copyAccount} aria-label="Copy account number" className="p-2 rounded-lg hover:bg-gray-100">
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          </button>
        </dd>
        <dt style={{ color: "var(--text-muted)" }}>Name</dt>
        <dd className="font-semibold">{bank.accountName}</dd>
        <dt style={{ color: "var(--text-muted)" }}>Reference</dt>
        <dd className="font-semibold">{order.orderId}</dd>
      </dl>
      <p className="text-xs mt-4" style={{ color: "var(--text-muted)" }}>
        Put the reference in the transfer description so we can match your payment. We&apos;ll mark the order paid once it arrives.
      </p>
    </section>
  );
}

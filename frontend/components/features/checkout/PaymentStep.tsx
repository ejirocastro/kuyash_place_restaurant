"use client";

import { useState } from "react";
import { CreditCard, Wallet, Banknote } from "lucide-react";
import type { OrderType } from "@/lib/pricing";
import type { HistoricalOrder } from "@/lib/store/orderHistoryStore";

export type PaymentMethod = HistoricalOrder["paymentMethod"];

interface PaymentStepProps {
  /** Only the methods the restaurant has set up */
  methods: PaymentMethod[];
  orderType: OrderType;
  initial: PaymentData | null;
  onNext: (data: PaymentData) => void;
  onBack: () => void;
}

export interface PaymentData {
  method: PaymentMethod;
  /** Card payments only: Paystack sends the receipt here */
  email?: string;
}

const ICONS = { card: CreditCard, transfer: Wallet, cash: Banknote };

export function paymentLabel(method: PaymentMethod, orderType: OrderType = "delivery"): string {
  if (method === "card") return "Credit/Debit Card";
  if (method === "transfer") return "Bank Transfer";
  return orderType === "dine_in" ? "Pay at the Restaurant" : "Cash on Delivery";
}

export default function PaymentStep({ methods, orderType, initial, onNext, onBack }: PaymentStepProps) {
  const [method, setMethod] = useState<PaymentMethod>(initial?.method ?? methods[0]);
  const [email, setEmail] = useState(initial?.email ?? "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNext(method === "card" ? { method, email } : { method });
  };

  const info = {
    card: ["You'll pay on Paystack's secure page after placing your order.", "We never see or store your card details."],
    transfer: ["You'll see our bank details as soon as you place your order.", "Please complete payment within 24 hours to confirm your order."],
    cash: orderType === "dine_in"
      ? ["Pay a member of staff when you're ready.", "Show them the QR code on your order page."]
      : ["Pay with cash when your order is delivered.", "Please have the exact amount ready for the delivery rider."],
  }[method];

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl mx-auto">
      <div className="bg-white rounded-xl border p-6 sm:p-8" style={{ borderColor: "var(--gray-mid)" }}>
        <h2 className="font-black text-xl sm:text-2xl mb-6" style={{ fontFamily: "var(--font-playfair)", color: "var(--black)" }}>
          Payment Method
        </h2>

        <div className={`grid grid-cols-1 gap-4 mb-6 ${methods.length === 3 ? "sm:grid-cols-3" : methods.length === 2 ? "sm:grid-cols-2" : ""}`}>
          {methods.map((id) => {
            const Icon = ICONS[id];
            const isSelected = method === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setMethod(id)}
                className="p-4 rounded-lg border-2 transition-all hover:scale-105 active:scale-95"
                style={{
                  borderColor: isSelected ? "var(--red)" : "var(--gray-mid)",
                  background: isSelected ? "rgba(217,4,41,0.05)" : "white",
                }}
              >
                <Icon className="w-6 h-6 mx-auto mb-2" style={{ color: isSelected ? "var(--red)" : "var(--text-muted)" }} />
                <p className="text-sm font-semibold" style={{ color: isSelected ? "var(--red)" : "var(--black)" }}>
                  {paymentLabel(id, orderType)}
                </p>
              </button>
            );
          })}
        </div>

        {method === "card" && (
          <div className="mb-4">
            <label htmlFor="pay-email" className="text-sm font-semibold mb-2 block" style={{ color: "var(--black)" }}>
              Email for Your Receipt
            </label>
            <input id="pay-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-3 rounded-lg border outline-none transition-colors focus:border-red-500"
              style={{ borderColor: "var(--gray-mid)" }} />
          </div>
        )}

        <div className="p-4 rounded-lg" style={{ background: "var(--off-white)" }}>
          <p className="text-sm mb-2" style={{ color: "var(--text-muted)" }}>{info[0]}</p>
          <p className="text-xs font-semibold" style={{ color: "var(--black)" }}>{info[1]}</p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col-reverse sm:flex-row gap-3 sm:gap-4 mt-6">
          <button
            type="button"
            onClick={onBack}
            className="flex-1 px-6 py-3.5 rounded-full text-sm font-bold transition-all duration-200 hover:bg-gray-100"
            style={{ border: "2px solid var(--gray-mid)", color: "var(--black)" }}
          >
            Back
          </button>
          <button
            type="submit"
            className="flex-1 px-6 py-3.5 rounded-full text-sm font-bold text-white transition-all duration-200 hover:opacity-90 hover:scale-[1.02] active:scale-95"
            style={{ background: "var(--red)" }}
          >
            Review Order
          </button>
        </div>
      </div>
    </form>
  );
}

"use client";

import { useState } from "react";
import { Phone, User } from "lucide-react";
import type { DeliveryData } from "./DeliveryStep";

interface DineInStepProps {
  tableNumber: number;
  initial: DeliveryData | null;
  onNext: (data: DeliveryData) => void;
}

const inputClass = "w-full px-4 py-3 rounded-lg border outline-none transition-colors focus:border-red-500";

/** Replaces the delivery form for customers who scanned the code on their table */
export default function DineInStep({ tableNumber, initial, onNext }: DineInStepProps) {
  const [fullName, setFullName] = useState(initial?.fullName ?? "");
  const [phone, setPhone] = useState(initial?.phone ?? "");
  const [notes, setNotes] = useState(initial?.deliveryNotes ?? "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNext({ fullName, phone, address: "", city: "", state: "", zipCode: "", deliveryNotes: notes });
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl mx-auto">
      <div className="bg-white rounded-xl border p-6 sm:p-8" style={{ borderColor: "var(--gray-mid)" }}>
        <h2 className="font-black text-xl sm:text-2xl mb-1" style={{ fontFamily: "var(--font-playfair)", color: "var(--black)" }}>
          Table {tableNumber}
        </h2>
        <p className="text-sm mb-6" style={{ color: "var(--text-muted)" }}>We&apos;ll bring your order to you.</p>

        <div className="space-y-4">
          <div>
            <label htmlFor="dine-name" className="flex items-center gap-2 text-sm font-semibold mb-2" style={{ color: "var(--black)" }}>
              <User className="w-4 h-4" style={{ color: "var(--red)" }} />
              Your Name
            </label>
            <input id="dine-name" required autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)}
              placeholder="So we know who the order is for" className={inputClass} style={{ borderColor: "var(--gray-mid)" }} />
          </div>
          <div>
            <label htmlFor="dine-phone" className="flex items-center gap-2 text-sm font-semibold mb-2" style={{ color: "var(--black)" }}>
              <Phone className="w-4 h-4" style={{ color: "var(--red)" }} />
              Phone Number (Optional)
            </label>
            <input id="dine-phone" type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
              placeholder="+234 800 000 0000" className={inputClass} style={{ borderColor: "var(--gray-mid)" }} />
          </div>
          <div>
            <label htmlFor="dine-notes" className="text-sm font-semibold mb-2 block" style={{ color: "var(--black)" }}>
              Note for the Kitchen (Optional)
            </label>
            <textarea id="dine-notes" rows={3} maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)}
              placeholder="Allergies, less pepper, serve together…" className={`${inputClass} resize-none`} style={{ borderColor: "var(--gray-mid)" }} />
          </div>
        </div>

        <button type="submit"
          className="w-full mt-6 px-6 py-3.5 rounded-full text-sm font-bold text-white transition-all duration-200 hover:opacity-90 hover:scale-[1.02] active:scale-95"
          style={{ background: "var(--red)" }}>
          Continue to Payment
        </button>
      </div>
    </form>
  );
}

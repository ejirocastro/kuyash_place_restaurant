"use client";

import { useEffect } from "react";
import { X, Check } from "lucide-react";

export type PriceRangeId = "any" | "under-3000" | "3000-4999" | "5000-9999" | "10000-up";

/** Non-overlapping bands over each dish's starting price (smallest size for juices) */
export const PRICE_RANGES: { id: PriceRangeId; label: string; min: number; max: number }[] = [
  { id: "any",        label: "Any price",          min: 0,     max: Infinity },
  { id: "under-3000", label: "Under ₦3,000",       min: 0,     max: 2999 },
  { id: "3000-4999",  label: "₦3,000 – ₦4,999",    min: 3000,  max: 4999 },
  { id: "5000-9999",  label: "₦5,000 – ₦9,999",    min: 5000,  max: 9999 },
  { id: "10000-up",   label: "₦10,000 and above",  min: 10000, max: Infinity },
];

export function inPriceRange(price: number, id: PriceRangeId): boolean {
  const range = PRICE_RANGES.find((r) => r.id === id) ?? PRICE_RANGES[0];
  return price >= range.min && price <= range.max;
}

interface MenuFiltersModalProps {
  isOpen: boolean;
  onClose: () => void;
  priceRange: PriceRangeId;
  onPriceRangeChange: (range: PriceRangeId) => void;
  /** How many dishes each price range would show, given the other filters */
  priceRangeCounts: Record<PriceRangeId, number>;
  resultsCount: number;
}

export default function MenuFiltersModal({
  isOpen,
  onClose,
  priceRange,
  onPriceRangeChange,
  priceRangeCounts,
  resultsCount,
}: MenuFiltersModalProps) {
  // Close on Escape and stop the page behind from scrolling while open
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
      style={{ background: "rgba(0,0,0,0.6)" }}
      onClick={onClose}
    >
      {/* Bottom sheet on phones, centred dialog from sm up */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="menu-filters-title"
        className="bg-white rounded-t-2xl sm:rounded-xl w-full sm:max-w-md max-h-[85svh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: "var(--gray-mid)" }}>
          <h2 id="menu-filters-title" className="text-lg font-bold" style={{ color: "var(--black)" }}>
            Filters
          </h2>
          <button
            onClick={onClose}
            aria-label="Close filters"
            className="w-10 h-10 -mr-2 rounded-full flex items-center justify-center transition-colors hover:bg-black/5"
          >
            <X className="w-5 h-5" style={{ color: "var(--black)" }} />
          </button>
        </div>

        {/* Options */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4">
          <fieldset>
            <legend className="text-sm font-bold mb-3" style={{ color: "var(--black)" }}>
              Price
            </legend>
            <div className="flex flex-col gap-2">
              {PRICE_RANGES.map((range) => {
                const selected = priceRange === range.id;
                const count = priceRangeCounts[range.id];
                const disabled = count === 0 && !selected;
                return (
                  <label
                    key={range.id}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg border-2 transition-colors ${
                      disabled ? "opacity-40 cursor-not-allowed" : "cursor-pointer"
                    }`}
                    style={{
                      borderColor: selected ? "var(--red)" : "var(--gray-mid)",
                      background: selected ? "rgba(217,4,41,0.05)" : "white",
                    }}
                  >
                    <input
                      type="radio"
                      name="price-range"
                      value={range.id}
                      checked={selected}
                      disabled={disabled}
                      onChange={() => onPriceRangeChange(range.id)}
                      className="sr-only"
                    />
                    <span
                      className="w-5 h-5 shrink-0 rounded-full border-2 flex items-center justify-center"
                      style={{
                        borderColor: selected ? "var(--red)" : "var(--gray-mid)",
                        background: selected ? "var(--red)" : "white",
                      }}
                      aria-hidden="true"
                    >
                      {selected && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
                    </span>
                    <span className="flex-1 text-sm font-semibold" style={{ color: "var(--black)" }}>
                      {range.label}
                    </span>
                    <span className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
                      {count}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        </div>

        {/* Footer */}
        <div
          className="flex gap-3 px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] border-t"
          style={{ borderColor: "var(--gray-mid)" }}
        >
          <button
            onClick={() => onPriceRangeChange("any")}
            disabled={priceRange === "any"}
            className="px-4 py-3 rounded-lg font-semibold text-sm border-2 transition-opacity disabled:opacity-40"
            style={{ borderColor: "var(--gray-mid)", color: "var(--black)" }}
          >
            Clear
          </button>
          <button
            onClick={onClose}
            className="flex-1 px-4 py-3 rounded-lg font-bold text-sm text-white transition-opacity hover:opacity-90"
            style={{ background: "var(--red)" }}
          >
            Show {resultsCount} {resultsCount === 1 ? "dish" : "dishes"}
          </button>
        </div>
      </div>
    </div>
  );
}

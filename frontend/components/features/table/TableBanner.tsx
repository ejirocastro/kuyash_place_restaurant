"use client";

import { Utensils } from "lucide-react";
import { useTableStore } from "@/lib/store/tableStore";

/** Shown while ordering from a table, so nobody at home sends food to the restaurant floor by mistake */
export default function TableBanner() {
  const { table, leaveTable } = useTableStore();
  if (!table) return null;

  return (
    <div
      className="flex items-center gap-3 rounded-xl px-4 py-2 mb-4 sm:mb-6"
      style={{ background: "rgba(217,4,41,0.06)", border: "1px solid rgba(217,4,41,0.2)" }}
    >
      <Utensils className="w-5 h-5 shrink-0" style={{ color: "var(--red)" }} aria-hidden="true" />
      <p className="flex-1 text-sm font-semibold" style={{ color: "var(--black)" }}>
        Ordering to Table {table.number}
      </p>
      <button onClick={leaveTable} className="py-2 text-sm font-semibold underline underline-offset-2" style={{ color: "var(--text-muted)" }}>
        Order delivery instead
      </button>
    </div>
  );
}

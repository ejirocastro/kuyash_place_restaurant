"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTableStore } from "@/lib/store/tableStore";

/** Remembers the table on this phone, then goes straight to the menu */
export default function StartTableOrder({ table, code }: { table: number; code: string }) {
  const router = useRouter();
  const setTable = useTableStore((s) => s.setTable);

  useEffect(() => {
    setTable(table, code);
    router.replace("/menu");
  }, [table, code, setTable, router]);

  return (
    <main className="min-h-screen flex items-center justify-center px-4 text-center" style={{ background: "var(--off-white)" }}>
      <div role="status">
        <p className="text-sm font-semibold" style={{ color: "var(--text-muted)" }}>Welcome to Kuyash Place</p>
        <h1 className="font-black text-4xl mt-1" style={{ fontFamily: "var(--font-playfair)", color: "var(--black)" }}>Table {table}</h1>
        <p className="text-sm mt-3" style={{ color: "var(--text-muted)" }}>Opening the menu…</p>
      </div>
    </main>
  );
}

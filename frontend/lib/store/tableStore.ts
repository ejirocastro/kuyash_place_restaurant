import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface TableSession {
  number: number;
  /** The signed code from the QR link; the server checks it when the order is placed */
  code: string;
  scannedAt: number;
}

/** After this long the customer has probably left, so stop sending their orders to the table */
const EXPIRES_AFTER_MS = 4 * 60 * 60 * 1000;

interface TableStore {
  table: TableSession | null;
  setTable: (number: number, code: string) => void;
  leaveTable: () => void;
}

export const useTableStore = create<TableStore>()(
  persist(
    (set) => ({
      table: null,
      setTable: (number, code) => set({ table: { number, code, scannedAt: Date.now() } }),
      leaveTable: () => set({ table: null }),
    }),
    {
      name: "kuyash-table-storage",
      merge: (saved, current) => {
        const table = (saved as Partial<TableStore> | undefined)?.table;
        return { ...current, table: table && Date.now() - table.scannedAt < EXPIRES_AFTER_MS ? table : null };
      },
    }
  )
);

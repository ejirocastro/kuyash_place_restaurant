"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, Info, X } from "lucide-react";
import { api, endpoints } from "@/lib/api";
import { cartLineFor, formatNaira } from "@/lib/data/menu";
import type { PublicMenu } from "@/lib/menu";
import { useCartStore, type CartItem } from "@/lib/store/cartStore";

interface Problem {
  id: string;
  name: string;
  reason: "sold_out" | "removed";
}

/**
 * Checks the cart against the live menu: brings prices and photos up to date (saying so when a price
 * changed) and lists anything that has sold out or left the menu, with a way to remove it.
 * Checks again whenever the customer comes back to the tab.
 */
export default function MenuCheck() {
  const items = useCartStore((s) => s.items);
  const removeItem = useCartStore((s) => s.removeItem);
  const [problems, setProblems] = useState<Problem[]>([]);
  const [priceNotes, setPriceNotes] = useState<string[]>([]);

  const check = useCallback(async () => {
    let menu: PublicMenu;
    try {
      menu = await api<PublicMenu>(endpoints.menu);
    } catch {
      return; // Offline or busy: the order itself is still checked when it's placed
    }
    const lines = new Map<string, Pick<CartItem, "name" | "description" | "price" | "image"> & { soldOut: boolean }>();
    for (const category of menu.categories) {
      for (const item of menu.items[category.slug] ?? []) {
        for (const size of item.sizes ?? [undefined]) {
          const { id, name, description, price, image } = cartLineFor(item, size);
          lines.set(id, { name, description, price, image, soldOut: item.soldOut === true });
        }
      }
    }
    const cart = useCartStore.getState();
    const changed = cart.refreshLines(lines);
    if (changed.length) {
      setPriceNotes((notes) => [...notes, ...changed.map((c) => `${c.name} is now ${formatNaira(c.to)} (was ${formatNaira(c.from)})`)]);
    }
    setProblems(
      useCartStore.getState().items.flatMap((item): Problem[] => {
        const line = lines.get(item.id);
        if (!line) return [{ id: item.id, name: item.name, reason: "removed" }];
        return line.soldOut ? [{ id: item.id, name: line.name, reason: "sold_out" }] : [];
      })
    );
  }, []);

  useEffect(() => {
    const first = setTimeout(check);
    const onVisible = () => document.visibilityState === "visible" && void check();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearTimeout(first);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [check]);

  // Only problems for things still in the cart
  const open = problems.filter((p) => items.some((i) => i.id === p.id));
  if (!open.length && !priceNotes.length) return null;

  return (
    <div className="space-y-3 mb-5">
      {open.length > 0 && (
        <div role="alert" className="rounded-xl p-4 text-sm" style={{ background: "#fef2f2", color: "#991b1b", border: "1px solid #fecaca" }}>
          <p className="flex items-center gap-2 font-bold mb-2">
            <AlertTriangle className="w-4 h-4 shrink-0" /> Please remove {open.length === 1 ? "this" : "these"} to place your order
          </p>
          <ul className="space-y-2">
            {open.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3">
                <span>
                  <strong>{p.name}</strong> {p.reason === "sold_out" ? "has sold out for now" : "is no longer on the menu"}
                </span>
                <button onClick={() => removeItem(p.id)} className="shrink-0 px-3 py-1.5 rounded-lg font-bold bg-white border" style={{ borderColor: "#fecaca" }}>
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {priceNotes.length > 0 && (
        <div role="status" className="rounded-xl p-4 text-sm flex items-start gap-3" style={{ background: "#eff6ff", color: "#1e40af", border: "1px solid #bfdbfe" }}>
          <Info className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-bold">Prices have been updated</p>
            <ul className="mt-1 space-y-0.5">{priceNotes.map((note) => <li key={note}>{note}</li>)}</ul>
          </div>
          <button onClick={() => setPriceNotes([])} aria-label="Dismiss price update" className="shrink-0 -m-1 p-1">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}

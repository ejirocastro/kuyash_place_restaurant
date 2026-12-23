"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartItem {
  id: string;
  name: string;
  description: string;
  price: number;
  quantity: number;
  imageKey?: string;
  /** Staff-uploaded photo */
  image?: string;
  customizations?: string[];
}

interface CartStore {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity"> & { quantity?: number }) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  /** Brings names, prices and photos up to date with the menu; returns the lines whose price changed */
  refreshLines: (current: Map<string, Pick<CartItem, "name" | "description" | "price" | "image">>) => { name: string; from: number; to: number }[];
  getTotalItems: () => number;
  getTotalPrice: () => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item) => {
        const existingItem = get().items.find((i) => i.id === item.id);

        if (existingItem) {
          set({
            items: get().items.map((i) =>
              i.id === item.id
                ? { ...i, quantity: i.quantity + (item.quantity || 1) }
                : i
            ),
          });
        } else {
          set({
            items: [...get().items, { ...item, quantity: item.quantity || 1 }],
          });
        }
      },

      removeItem: (id) => {
        set({ items: get().items.filter((item) => item.id !== id) });
      },

      updateQuantity: (id, quantity) => {
        if (quantity <= 0) {
          get().removeItem(id);
          return;
        }

        set({
          items: get().items.map((item) =>
            item.id === id ? { ...item, quantity } : item
          ),
        });
      },

      clearCart: () => {
        set({ items: [] });
      },

      refreshLines: (current) => {
        const changed: { name: string; from: number; to: number }[] = [];
        const items = get().items.map((item) => {
          const line = current.get(item.id);
          if (!line) return item;
          if (line.price !== item.price) changed.push({ name: line.name, from: item.price, to: line.price });
          const { image, ...rest } = line;
          return { ...item, ...rest, ...(image ? { image } : { image: undefined }) };
        });
        set({ items });
        return changed;
      },

      getTotalItems: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0);
      },

      getTotalPrice: () => {
        return get().items.reduce(
          (total, item) => total + item.price * item.quantity,
          0
        );
      },
    }),
    {
      name: "kuyash-cart-storage",
    }
  )
);

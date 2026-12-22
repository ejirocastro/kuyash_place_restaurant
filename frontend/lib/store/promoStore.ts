import { create } from "zustand";
import { PROMO_CODES, findPromo, promoDiscount, type PromoCode } from "@/lib/pricing";

export type { PromoCode } from "@/lib/pricing";

interface PromoStore {
  appliedPromo: PromoCode | null;
  availablePromos: PromoCode[];
  applyPromo: (code: string, orderTotal: number) => { success: boolean; message: string; discount: number };
  removePromo: () => void;
  getAppliedPromo: () => PromoCode | null;
  calculateDiscount: (orderTotal: number) => number;
  initializePromos: () => void;
}

export const usePromoStore = create<PromoStore>((set, get) => ({
  appliedPromo: null,
  availablePromos: [],

  initializePromos: () => {
    set({ availablePromos: PROMO_CODES });
  },

  applyPromo: (code, orderTotal) => {
    const promo = findPromo(code);

    if (!promo) {
      return { success: false, message: "Invalid promo code", discount: 0 };
    }

    if (promo.minOrderValue && orderTotal < promo.minOrderValue) {
      return {
        success: false,
        message: `Minimum order value of ₦${promo.minOrderValue.toFixed(2)} required`,
        discount: 0,
      };
    }

    set({ appliedPromo: promo });
    return { success: true, message: "Promo code applied successfully!", discount: promoDiscount(orderTotal, promo) };
  },

  removePromo: () => {
    set({ appliedPromo: null });
  },

  getAppliedPromo: () => {
    return get().appliedPromo;
  },

  calculateDiscount: (orderTotal) => promoDiscount(orderTotal, get().appliedPromo),
}));

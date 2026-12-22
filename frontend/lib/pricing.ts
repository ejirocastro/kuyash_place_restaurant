/**
 * Order pricing, shared by the cart, checkout and the server. The server always recalculates
 * from its own menu prices, so what the browser sends is never trusted.
 *
 * TODO: DELIVERY_FEE and the promo amounts are left over from when the site used small
 * placeholder prices (₦5 delivery, ₦10 maximum discount). Confirm real amounts with the owner.
 */
export const DELIVERY_FEE = 5;
export const TAX_RATE = 0.075;

export type OrderType = "delivery" | "dine_in";

export interface PromoCode {
  code: string;
  type: "percentage" | "fixed" | "freeDelivery";
  value: number;
  minOrderValue?: number;
  maxDiscount?: number;
  description: string;
}

export const PROMO_CODES: PromoCode[] = [
  { code: "WELCOME10", type: "percentage", value: 10, minOrderValue: 20, maxDiscount: 10, description: "10% off your first order (max ₦10)" },
  { code: "SAVE500", type: "fixed", value: 5, minOrderValue: 30, description: "₦5 off orders over ₦30" },
  { code: "FREEDEL", type: "freeDelivery", value: 0, minOrderValue: 25, description: "Free delivery on orders over ₦25" },
  { code: "MEGA20", type: "percentage", value: 20, minOrderValue: 50, maxDiscount: 20, description: "20% off orders over ₦50 (max ₦20)" },
  { code: "FLAT15", type: "fixed", value: 15, minOrderValue: 100, description: "₦15 off orders over ₦100" },
];

export function findPromo(code: string): PromoCode | undefined {
  return PROMO_CODES.find((p) => p.code === code.trim().toUpperCase());
}

export interface Pricing {
  subtotal: number;
  discount: number;
  deliveryFee: number;
  tax: number;
  total: number;
}

const round = (n: number) => Math.round(n * 100) / 100;

export function promoDiscount(subtotal: number, promo: PromoCode | null | undefined): number {
  if (!promo || subtotal < (promo.minOrderValue ?? 0)) return 0;
  if (promo.type === "percentage") return round(Math.min((subtotal * promo.value) / 100, promo.maxDiscount ?? Infinity));
  if (promo.type === "fixed") return Math.min(promo.value, subtotal);
  return 0;
}

export function priceOrder(subtotal: number, promo: PromoCode | null | undefined, type: OrderType): Pricing {
  const eligible = promo && subtotal >= (promo.minOrderValue ?? 0) ? promo : null;
  const discount = promoDiscount(subtotal, eligible);
  const deliveryFee = type === "dine_in" || eligible?.type === "freeDelivery" || subtotal === 0 ? 0 : DELIVERY_FEE;
  const tax = round((subtotal - discount) * TAX_RATE);
  return { subtotal: round(subtotal), discount, deliveryFee, tax, total: round(subtotal - discount + deliveryFee + tax) };
}

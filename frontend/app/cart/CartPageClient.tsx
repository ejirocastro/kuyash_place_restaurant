"use client";

import { useCartStore } from "@/lib/store/cartStore";
import TableBanner from "@/components/features/table/TableBanner";
import MenuCheck from "@/components/features/cart/MenuCheck";
import { CartItemCompact, CartSummaryCompact, EmptyCart, SavedForLater, RecommendedItems } from "@/components/features/cart";

export default function CartPage() {
  const { items } = useCartStore();

  return (
    <div className="min-h-screen flex flex-col pt-20 sm:pt-24" style={{ background: "var(--off-white)" }}>
      <main className="flex-1 pb-12">
        {items.length === 0 ? (
          <EmptyCart />
        ) : (
          <div className="container-custom">
            <TableBanner />
            {/* Compact Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="font-black text-2xl sm:text-3xl" style={{ fontFamily: "var(--font-playfair)", color: "var(--black)" }}>
                  Shopping Cart
                </h1>
                <p className="text-xs sm:text-sm mt-1" style={{ color: "var(--text-muted)" }}>
                  {items.length} {items.length === 1 ? "item" : "items"}
                </p>
              </div>
            </div>

            <MenuCheck />

            {/* 2-Column Layout on desktop. On phones the summary (with the checkout
                button) comes straight after the items, before the extras. */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 items-start">
              {/* Cart Items */}
              <div className="lg:col-span-2 min-w-0 bg-white rounded-xl border p-3 sm:p-6" style={{ borderColor: "var(--gray-mid)" }}>
                <div className="space-y-3">
                  {items.map((item) => (
                    <CartItemCompact key={item.id} item={item} />
                  ))}
                </div>
              </div>

              {/* Summary (right column on desktop) */}
              <div className="lg:col-start-3 lg:row-start-1 lg:row-span-2 min-w-0 lg:self-stretch">
                <CartSummaryCompact />
              </div>

              {/* Extras */}
              <div className="lg:col-span-2 min-w-0 space-y-4">
                <SavedForLater />
                <RecommendedItems />
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

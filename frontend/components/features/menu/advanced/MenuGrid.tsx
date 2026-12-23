"use client";

import { useEffect, useState } from "react";
import { ShoppingCart, Heart, Check, Info, Plus } from "lucide-react";
import { useCartStore } from "@/lib/store/cartStore";
import DishImage from "@/components/ui/DishImage";
import { useWishlistStore } from "@/lib/store/wishlistStore";
import type { MenuItem } from "@/lib/types";
import type { ViewMode } from "@/app/menu/MenuPageClient";
import MenuItemDetailModal from "../MenuItemDetailModal";
import { cartLineFor, menuItemId } from "@/lib/data/menu";

interface MenuGridProps {
  items: MenuItem[];
  /** The whole menu, so shared links open a dish even when filters hide it */
  allItems: MenuItem[];
  viewMode: ViewMode;
  selectedItems: Set<string>;
  onSelectItem: (itemId: string) => void;
}

export default function MenuGrid({ items, allItems, viewMode, selectedItems, onSelectItem }: MenuGridProps) {
  const { addItem } = useCartStore();
  const { addItem: addToWishlist, removeItem: removeFromWishlist, items: wishlistItems } = useWishlistStore();
  // Read from `items`, not the store's isInWishlist getter, so hydration matches the server HTML
  const isInWishlist = (id: string) => wishlistItems.some((i) => i.id === id);
  const [addedItems, setAddedItems] = useState<Set<string>>(new Set());
  const [detailItem, setDetailItem] = useState<MenuItem | null>(null);

  // Shared links (/menu?dish=jollof-rice) open that dish
  useEffect(() => {
    const dish = new URLSearchParams(window.location.search).get("dish");
    const shared = dish && allItems.find((i) => menuItemId(i) === dish);
    if (!shared) return;
    const timer = setTimeout(() => setDetailItem(shared));
    window.history.replaceState(null, "", "/menu"); // so refreshing doesn't reopen it
    return () => clearTimeout(timer);
  }, [allItems]);

  const handleAddToCart = (item: MenuItem, e: React.MouseEvent) => {
    e.stopPropagation();
    if (item.soldOut) return;
    const itemId = menuItemId(item);
    addItem(cartLineFor(item));

    setAddedItems(prev => new Set(prev).add(itemId));
    setTimeout(() => {
      setAddedItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(itemId);
        return newSet;
      });
    }, 2000);
  };

  const handleToggleWishlist = (item: MenuItem, e: React.MouseEvent) => {
    e.stopPropagation();
    const itemId = menuItemId(item);

    if (isInWishlist(itemId)) {
      removeFromWishlist(itemId);
    } else {
      addToWishlist({
        id: itemId,
        name: item.name,
        description: item.description,
        price: item.price,
        imageKey: item.imageKey,
        image: item.image,
      });
    }
  };

  const handleSelectItem = (item: MenuItem, e: React.MouseEvent) => {
    e.stopPropagation();
    if (item.soldOut) return;
    const itemId = menuItemId(item);
    onSelectItem(itemId);
  };

  if (viewMode === "list") {
    return (
      <>
        <div className="space-y-3">
          {items.map((item) => {
            const itemId = menuItemId(item);
            const isSelected = selectedItems.has(itemId);
            const isAdded = addedItems.has(itemId);
            const inWishlist = isInWishlist(itemId);

            return (
              <div
                key={itemId}
                onClick={() => setDetailItem(item)}
                className="bg-white rounded-xl p-3 sm:p-4 flex items-center gap-3 sm:gap-4 transition-all hover:shadow-lg cursor-pointer"
                style={{ border: `2px solid ${isSelected ? "var(--red)" : "var(--gray-mid)"}` }}
              >
                {/* Checkbox */}
                <button
                  onClick={(e) => handleSelectItem(item, e)}
                  disabled={item.soldOut}
                  aria-label={isSelected ? `Unselect ${item.name}` : `Select ${item.name}`}
                  className="hidden sm:flex w-6 h-6 rounded border-2 items-center justify-center shrink-0 transition-all disabled:opacity-30"
                  style={{
                    borderColor: isSelected ? "var(--red)" : "var(--gray-mid)",
                    background: isSelected ? "var(--red)" : "white",
                  }}
                >
                  {isSelected && <Check className="w-4 h-4 text-white" />}
                </button>

                {/* Image */}
                <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-lg overflow-hidden shrink-0" style={{ background: "var(--cream)" }}>
                  <DishImage imageKey={item.imageKey} src={item.image} alt={item.name} sizes="96px" placeholderClassName="text-3xl" />
                  {item.soldOut && <SoldOutOverlay />}
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-sm sm:text-base truncate" style={{ color: "var(--black)" }}>
                    {item.name}
                  </h3>
                  <p className="text-xs sm:text-sm mt-1 line-clamp-2" style={{ color: "var(--text-muted)" }}>
                    {item.description}
                  </p>
                  <div className="hidden sm:flex items-center gap-1 mt-2">
                    {[...Array(5)].map((_, i) => (
                      <svg key={i} className="w-3 h-3" viewBox="0 0 20 20" fill="var(--red)">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                    <span className="text-xs ml-1" style={{ color: "var(--text-muted)" }}>5.0 (247)</span>
                  </div>
                </div>

                {/* Price */}
                <div className="text-right shrink-0">
                  <p className="font-black text-base sm:text-2xl mb-2" style={{ fontFamily: "var(--font-playfair)", color: "var(--red)" }}>
                    {item.price}
                  </p>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => handleToggleWishlist(item, e)}
                      className="hidden sm:flex w-9 h-9 rounded-full items-center justify-center transition-all hover:bg-red-50"
                      style={{ border: "2px solid var(--gray-mid)" }}
                    >
                      <Heart className={`w-4 h-4 ${inWishlist ? "fill-current" : ""}`} style={{ color: "var(--red)" }} />
                    </button>
                    {item.soldOut ? (
                      <SoldOutPill />
                    ) : (
                      <button
                        onClick={(e) => handleAddToCart(item, e)}
                        aria-label={isAdded ? "Added to cart" : "Add to cart"}
                        className="flex items-center gap-2 p-2.5 sm:px-4 sm:py-2 rounded-full text-sm font-bold text-white transition-all hover:opacity-90"
                        style={{ background: isAdded ? "var(--black)" : "var(--red)" }}
                      >
                        {isAdded ? <Check className="w-4 h-4" /> : <ShoppingCart className="w-4 h-4" />}
                        <span className="hidden sm:inline">{isAdded ? "Added" : "Add"}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {detailItem && (
          <MenuItemDetailModal
            item={detailItem}
            isOpen={true}
            onClose={() => setDetailItem(null)}
          />
        )}
      </>
    );
  }

  // Grid and Compact views would go here (similar structure to existing MenuItem component)
  return (
    // Grid view: horizontal row cards on phones (thumbnail left), photo-top cards from sm up.
    // Compact view: 2-up photo tiles on phones.
    <div className={`grid ${
      viewMode === "grid"
        ? "grid-cols-1 gap-3 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3"
        : "grid-cols-2 gap-3 sm:gap-6 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
    }`}>
      {items.map((item) => {
        const itemId = menuItemId(item);
        const isSelected = selectedItems.has(itemId);
        const isAdded = addedItems.has(itemId);
        const inWishlist = isInWishlist(itemId);

        return (
          <div
            key={itemId}
            onClick={() => setDetailItem(item)}
            className={`bg-white rounded-xl overflow-hidden transition-all hover:shadow-lg cursor-pointer ${
              viewMode === "grid" ? "flex sm:block" : ""
            }`}
            style={{ border: `2px solid ${isSelected ? "var(--red)" : "var(--gray-mid)"}` }}
          >
            {/* Image */}
            <div
              className={`relative overflow-hidden ${
                viewMode === "grid" ? "w-28 shrink-0 min-h-28 sm:w-full sm:h-40" : "w-full h-28 sm:h-40"
              }`}
              style={{ background: "var(--cream)" }}
            >
              <DishImage imageKey={item.imageKey} src={item.image} alt={item.name} sizes="(max-width: 640px) 50vw, 33vw" placeholderClassName="text-3xl sm:text-5xl" />
              {item.soldOut && <SoldOutOverlay />}

              {/* Selection Checkbox */}
              <button
                onClick={(e) => handleSelectItem(item, e)}
                disabled={item.soldOut}
                aria-label={isSelected ? `Unselect ${item.name}` : `Select ${item.name}`}
                className="hidden sm:flex absolute top-3 left-3 w-6 h-6 rounded border-2 items-center justify-center transition-all disabled:hidden"
                style={{
                  borderColor: isSelected ? "var(--red)" : "white",
                  background: isSelected ? "var(--red)" : "rgba(255,255,255,0.9)",
                }}
              >
                {isSelected && <Check className="w-4 h-4 text-white" />}
              </button>

              {/* Wishlist */}
              <button
                onClick={(e) => handleToggleWishlist(item, e)}
                aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
                className="absolute top-2 right-2 sm:top-3 sm:right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all hover:scale-110"
                style={{ background: "rgba(255,255,255,0.95)" }}
              >
                <Heart className={`w-4 h-4 ${inWishlist ? "fill-current" : ""}`} style={{ color: "var(--red)" }} />
              </button>
            </div>

            {/* Content */}
            <div className={`p-3 sm:p-4 ${viewMode === "grid" ? "flex-1 min-w-0 flex flex-col sm:block" : ""}`}>
              <h3 className="font-bold text-sm truncate mb-1" style={{ color: "var(--black)" }}>
                {item.name}
              </h3>
              {viewMode === "grid" && (
                <p className="text-xs line-clamp-2 mb-2" style={{ color: "var(--text-muted)" }}>
                  {item.description}
                </p>
              )}

              <div className="flex items-center justify-between mt-auto pt-1 sm:mt-2 sm:pt-0">
                <span className="font-black text-lg" style={{ color: "var(--red)" }}>
                  {item.price}
                </span>
                {item.soldOut ? (
                  <SoldOutPill />
                ) : (
                  <button
                    onClick={(e) => handleAddToCart(item, e)}
                    aria-label={isAdded ? "Added to cart" : "Add to cart"}
                    className="w-8 h-8 rounded-full flex items-center justify-center transition-all hover:scale-110"
                    style={{ background: isAdded ? "var(--black)" : "var(--red)" }}
                  >
                    {isAdded ? <Check className="w-4 h-4 text-white" /> : <Plus className="w-4 h-4 text-white" />}
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })}

      {detailItem && (
        <MenuItemDetailModal
          item={detailItem}
          isOpen={true}
          onClose={() => setDetailItem(null)}
        />
      )}
    </div>
  );
}

/** Dims the dish photo of something staff have marked sold out */
function SoldOutOverlay() {
  return (
    <div className="absolute inset-0 flex items-center justify-center" style={{ background: "rgba(255,255,255,0.55)" }}>
      <span className="px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wide text-white" style={{ background: "var(--black)" }}>
        Sold out
      </span>
    </div>
  );
}

function SoldOutPill() {
  return (
    <span className="px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap" style={{ background: "var(--gray-light, #f3f4f6)", color: "var(--text-muted)" }}>
      Sold out
    </span>
  );
}

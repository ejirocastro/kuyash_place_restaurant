"use client";

import { useState } from "react";
import { X, Plus, Minus, ShoppingCart, Heart, Share2 } from "lucide-react";
import type { MenuItem } from "@/lib/types";
import { cartLineFor, formatNaira, menuItemId } from "@/lib/data/menu";
import { shareLink } from "@/lib/share";
import DishImage from "@/components/ui/DishImage";
import { useCartStore } from "@/lib/store/cartStore";
import { useWishlistStore } from "@/lib/store/wishlistStore";

interface MenuItemDetailModalProps {
  item: MenuItem;
  isOpen: boolean;
  onClose: () => void;
}

export default function MenuItemDetailModal({ item, isOpen, onClose }: MenuItemDetailModalProps) {
  const [quantity, setQuantity] = useState(1);
  // Only items sold in sizes (fresh juices) have options; the first size is preselected
  const [sizeIndex, setSizeIndex] = useState(0);
  const [specialInstructions, setSpecialInstructions] = useState("");
  const { addItem } = useCartStore();
  const { addItem: addToWishlist, isInWishlist } = useWishlistStore();

  if (!isOpen) return null;

  const size = item.sizes?.[sizeIndex];
  const line = cartLineFor(item, size);
  const totalPrice = line.price * quantity;
  const getItemId = () => menuItemId(item);

  const handleAddToCart = () => {
    if (item.soldOut) return;
    addItem({ ...line, quantity });
    alert(`Added ${quantity}x ${line.name} to cart!`);
    onClose();
  };

  const handleAddToWishlist = () => {
    addToWishlist({
      id: getItemId(),
      name: item.name,
      description: item.description,
      price: item.price,
      imageKey: item.imageKey,
      image: item.image,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
      style={{ background: "rgba(0,0,0,0.7)" }}
      onClick={onClose}
    >
      {/* Bottom sheet on phones, centred dialog from sm up */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={item.name}
        className="bg-white rounded-t-2xl sm:rounded-xl max-w-2xl w-full max-h-[92svh] sm:max-h-[90vh] overflow-y-auto overscroll-contain"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Image */}
        <div className="relative h-44 sm:h-80" style={{ background: "var(--off-white)" }}>
          <DishImage imageKey={item.imageKey} src={item.image} alt={item.name} sizes="(max-width: 640px) 100vw, 672px" placeholderClassName="text-6xl" />

          {/* Close Button */}
          <button
            onClick={onClose}
            aria-label="Close"
            className="absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center transition-all hover:scale-110"
            style={{ background: "rgba(255,255,255,0.9)" }}
          >
            <X className="w-6 h-6" style={{ color: "var(--black)" }} />
          </button>

          {/* Actions */}
          <div className="absolute top-4 left-4 flex gap-2">
            <button
              onClick={handleAddToWishlist}
              className="w-10 h-10 rounded-full flex items-center justify-center transition-all hover:scale-110"
              style={{ background: "rgba(255,255,255,0.9)" }}
            >
              <Heart
                className={`w-5 h-5 ${isInWishlist(getItemId()) ? "fill-red-500 text-red-500" : ""}`}
                style={{ color: isInWishlist(getItemId()) ? "var(--red)" : "var(--black)" }}
              />
            </button>
            <button
              onClick={async () => {
                if (await shareLink(`${item.name} at Kuyash Place`, `/menu?dish=${getItemId()}`)) alert("Link copied");
              }}
              aria-label="Share this dish"
              className="w-10 h-10 rounded-full flex items-center justify-center transition-all hover:scale-110"
              style={{ background: "rgba(255,255,255,0.9)" }}
            >
              <Share2 className="w-5 h-5" style={{ color: "var(--black)" }} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="px-5 pt-5 sm:p-8">
          {/* Title & Description */}
          <div className="mb-6">
            <h2 className="font-black text-2xl sm:text-3xl mb-2" style={{ fontFamily: "var(--font-playfair)", color: "var(--black)" }}>
              {item.name}
            </h2>
            {item.description && (
              <p className="text-sm sm:text-base mb-3" style={{ color: "var(--text-muted)" }}>
                {item.description}
              </p>
            )}
            <p className="font-black text-2xl" style={{ fontFamily: "var(--font-playfair)", color: "var(--red)" }}>
              {size ? formatNaira(size.price) : item.price}
            </p>
          </div>

          {/* Size */}
          {item.sizes && (
            <div className="mb-6">
              <h3 className="font-black text-lg mb-3" style={{ color: "var(--black)" }}>
                Size
              </h3>
              <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Size">
                {item.sizes.map((option, index) => {
                  const isSelected = index === sizeIndex;
                  return (
                    <button
                      key={option.label}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => setSizeIndex(index)}
                      className="p-3 rounded-lg text-left transition-all"
                      style={{
                        background: isSelected ? "rgba(217,4,41,0.05)" : "var(--gray-light)",
                        border: `2px solid ${isSelected ? "var(--red)" : "var(--gray-mid)"}`,
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm" style={{ color: "var(--black)" }}>
                          {option.label}
                        </span>
                        <span className="text-xs font-bold" style={{ color: "var(--red)" }}>
                          {formatNaira(option.price)}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Special Instructions */}
          <div className="mb-6">
            <label className="block text-sm font-bold mb-2" style={{ color: "var(--black)" }}>
              Special Instructions (Optional)
            </label>
            <textarea
              value={specialInstructions}
              onChange={(e) => setSpecialInstructions(e.target.value)}
              placeholder="Any special requests? (e.g., less spicy, extra sauce)"
              rows={3}
              className="w-full px-4 py-3 rounded-lg border font-semibold resize-none"
              style={{ borderColor: "var(--gray-mid)" }}
            />
          </div>

          {/* Quantity & Add to Cart — pinned to the bottom of the sheet on phones */}
          <div className="sticky bottom-0 -mx-5 px-5 py-3 sm:static sm:mx-0 sm:px-0 sm:py-0 bg-white border-t sm:border-0 flex items-center gap-3 sm:gap-4" style={{ borderColor: "var(--gray-mid)", paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
            {/* Quantity */}
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                aria-label="Decrease quantity"
                className="w-10 h-10 rounded-full flex items-center justify-center transition-all hover:opacity-80"
                style={{ background: "var(--gray-light)", color: "var(--black)" }}
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-black text-xl w-6 sm:w-8 text-center" style={{ color: "var(--black)" }}>
                {quantity}
              </span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                aria-label="Increase quantity"
                className="w-10 h-10 rounded-full flex items-center justify-center transition-all hover:opacity-80"
                style={{ background: "var(--red)", color: "white" }}
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Add to Cart */}
            <button
              onClick={handleAddToCart}
              disabled={item.soldOut}
              className="flex-1 min-w-0 px-3 sm:px-6 py-3 rounded-lg font-bold text-sm sm:text-base flex items-center justify-center gap-2 transition-all hover:opacity-90 disabled:opacity-40"
              style={{ background: "var(--red)", color: "white" }}
            >
              <ShoppingCart className="hidden min-[360px]:block w-5 h-5 shrink-0" />
              {item.soldOut ? (
                <span className="truncate">Sold out for now</span>
              ) : (
                <span className="truncate"><span className="sm:hidden">Add</span><span className="hidden sm:inline">Add to Cart</span> • {formatNaira(totalPrice)}</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

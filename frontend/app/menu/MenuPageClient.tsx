"use client";

import { useState, useMemo, useCallback } from "react";
import {
  MenuHero,
  MenuFiltersBar,
  MenuCategoriesScroll,
  MenuGrid,
  MenuViewToggle,
  QuickAddBar,
  MenuFiltersModal,
} from "@/components/features/menu/advanced";
import { PRICE_RANGES, inPriceRange, type PriceRangeId } from "@/components/features/menu/advanced/MenuFiltersModal";
import TableBanner from "@/components/features/table/TableBanner";
import { menuItemId, menuItemPrice } from "@/lib/data/menu";
import type { PublicMenu } from "@/lib/menu";
import type { MenuItem } from "@/lib/types";

export type ViewMode = "grid" | "list" | "compact";
export type SortOption = "popular" | "price-low" | "price-high";

export interface MenuFilters {
  search: string;
  category: string;
  priceRange: PriceRangeId;
  sortBy: SortOption;
}

export default function MenuPage({ menu }: { menu: PublicMenu }) {
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [filters, setFilters] = useState<MenuFilters>({
    search: "",
    category: "all",
    priceRange: "any",
    sortBy: "popular",
  });
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [showFiltersModal, setShowFiltersModal] = useState(false);

  // Get all menu items
  const allItems = useMemo(() => {
    const items: (MenuItem & { category: string })[] = [];
    menu.categories.forEach(({ slug }) => {
      (menu.items[slug] ?? []).forEach(item => {
        items.push({
          ...item,
          category: slug,
        });
      });
    });
    return items;
  }, [menu]);

  // Items matching every filter except price (used for the price option counts)
  const itemsBeforePrice = useMemo(() => {
    let items = allItems;

    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      items = items.filter(
        item =>
          item.name.toLowerCase().includes(searchLower) ||
          item.description.toLowerCase().includes(searchLower)
      );
    }

    // Category filter
    if (filters.category !== "all") {
      items = items.filter(item => item.category === filters.category);
    }

    return items;
  }, [allItems, filters.search, filters.category]);

  const priceRangeCounts = useMemo(() => {
    const counts = {} as Record<PriceRangeId, number>;
    PRICE_RANGES.forEach(range => {
      counts[range.id] = itemsBeforePrice.filter(item => inPriceRange(menuItemPrice(item), range.id)).length;
    });
    return counts;
  }, [itemsBeforePrice]);

  // Filter and sort items
  const filteredItems = useMemo(() => {
    let items = itemsBeforePrice;

    // Price filter
    if (filters.priceRange !== "any") {
      items = items.filter(item => inPriceRange(menuItemPrice(item), filters.priceRange));
    }

    // Sort items
    items = [...items].sort((a, b) => {
      switch (filters.sortBy) {
        case "price-low":
          return menuItemPrice(a) - menuItemPrice(b);
        case "price-high":
          return menuItemPrice(b) - menuItemPrice(a);
        default:
          return 0;
      }
    });

    return items;
  }, [itemsBeforePrice, filters.priceRange, filters.sortBy]);

  const handleSelectItem = (itemId: string) => {
    const newSelected = new Set(selectedItems);
    if (newSelected.has(itemId)) {
      newSelected.delete(itemId);
    } else {
      newSelected.add(itemId);
    }
    setSelectedItems(newSelected);
  };

  const closeFiltersModal = useCallback(() => setShowFiltersModal(false), []);

  const handleClearSelection = () => {
    setSelectedItems(new Set());
  };

  return (
    <div className="min-h-screen flex flex-col pt-20 sm:pt-24" style={{ background: "var(--off-white)" }}>
      <main className="flex-1 pb-12">
        {/* Hero Section */}
        <MenuHero totalItems={allItems.length} />

        <div className="container-custom">
          <TableBanner />

          {/* Categories Horizontal Scroll */}
          <MenuCategoriesScroll
            categories={menu.categories}
            activeCategory={filters.category}
            onCategoryChange={(category) => setFilters({ ...filters, category })}
          />

          {/* Filters Bar */}
          <MenuFiltersBar
            filters={filters}
            onFiltersChange={setFilters}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            onShowFilters={() => setShowFiltersModal(true)}
            resultsCount={filteredItems.length}
          />

          {/* Menu Grid */}
          <MenuGrid
            items={filteredItems}
            allItems={allItems}
            viewMode={viewMode}
            selectedItems={selectedItems}
            onSelectItem={handleSelectItem}
          />

          {/* Quick Add Bar (when items selected) */}
          {selectedItems.size > 0 && (
            <QuickAddBar
              selectedCount={selectedItems.size}
              selectedItems={Array.from(selectedItems)
                .map(id => filteredItems.find(item =>
                  menuItemId(item) === id
                ))
                .filter(Boolean) as MenuItem[]}
              onClear={handleClearSelection}
            />
          )}

          {/* Advanced Filters Modal */}
          <MenuFiltersModal
            isOpen={showFiltersModal}
            onClose={closeFiltersModal}
            priceRange={filters.priceRange}
            onPriceRangeChange={(priceRange) => setFilters(current => ({ ...current, priceRange }))}
            priceRangeCounts={priceRangeCounts}
            resultsCount={filteredItems.length}
          />
        </div>
      </main>
    </div>
  );
}

"use client";

import { useState } from "react";
import {
  Utensils,
  Clock,
  Star,
  Search,
  X,
  Plus,
  Minus,
  CheckCircle2,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import Badge from "@/components/ui/Badge";
import { useMenuData } from "@/components/shared/useMenuData";
import type { MenuItem, PublicRestaurantConfig } from "@/lib/types";

export default function SavorMenuView({
  restaurant,
}: {
  restaurant: PublicRestaurantConfig;
}) {
  const currency = restaurant.settings?.currency || "৳";
  const {
    loading,
    categories,
    filteredItems,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    sessionInfo,
    addItemToOrder,
  } = useMenuData(restaurant.slug);

  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [specialInstructions, setSpecialInstructions] = useState("");

  const handleConfirmOrder = () => {
    if (!selectedItem) return;
    const ok = addItemToOrder(selectedItem, quantity, specialInstructions);
    if (ok) {
      setSelectedItem(null);
      setQuantity(1);
      setSpecialInstructions("");
    }
  };

  return (
    <div className="min-h-screen bg-surface-warm px-4 py-6 text-text-main md:px-8 md:py-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 space-y-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-black tracking-tight text-brand-primary md:text-3xl">
                  Explore Menu 🍽️
                </h1>
                {sessionInfo && (
                  <span className="rounded-full border border-accent-gold/40 bg-surface-cream px-3 py-1 text-xs font-bold text-brand-primary shadow-xs">
                    Table {sessionInfo.tableNo} • {sessionInfo.guestId}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs font-medium text-brand-muted md:text-sm">
                {restaurant.hero?.subheadline || "Freshly prepared delicious food & drinks"}
              </p>
            </div>

            <div className="relative w-full sm:w-72 md:w-80">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-muted"
              />
              <input
                type="text"
                placeholder="Search food, drinks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-2xl border border-border-soft bg-surface-white py-3 pl-11 pr-4 text-sm shadow-xs outline-none transition focus:border-accent-gold focus:ring-4 focus:ring-accent-gold/20"
              />
            </div>
          </div>

          <div className="no-scrollbar flex gap-2 overflow-x-auto pt-2 pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`whitespace-nowrap rounded-xl px-5 py-2.5 text-xs font-bold transition-all md:text-sm ${
                  selectedCategory === cat
                    ? "scale-[1.02] bg-brand-primary text-white shadow-md shadow-brand-primary/10"
                    : "border border-border-soft bg-surface-white text-brand-muted hover:bg-surface-cream"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="py-24 text-center text-sm font-medium text-brand-muted">
            Loading menu items...
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border-soft bg-surface-white py-20 text-center text-brand-muted">
            <p className="text-sm font-semibold">
              No food items found matching your filter.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredItems.map((item) => (
              <motion.div
                key={item._id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                onClick={() => {
                  if (item.availability !== "Available") return;
                  setSelectedItem(item);
                  setQuantity(1);
                }}
                className={`group flex flex-col justify-between overflow-hidden rounded-3xl border border-border-soft bg-surface-white p-4 shadow-sm transition-all duration-300 ${
                  item.availability === "Available"
                    ? "cursor-pointer hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-primary/10"
                    : "cursor-not-allowed opacity-60 grayscale-[30%]"
                }`}
              >
                <div>
                  <div className="relative h-48 w-full overflow-hidden rounded-2xl bg-surface-cream">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-brand-secondary">
                        <Utensils size={40} />
                      </div>
                    )}
                    <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                      {item.featured && (
                        <Badge variant="brand" className="shadow-sm">
                          <Star size={11} className="fill-accent-gold text-accent-hover" />
                          Featured
                        </Badge>
                      )}
                      <Badge variant="neutral" className="shadow-sm">
                        {item.foodType}
                      </Badge>
                    </div>
                    {item.availability === "Available" ? (
                      <div className="absolute right-3 top-3">
                        <Badge variant="success">Available</Badge>
                      </div>
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-[2px]">
                        <Badge variant="danger">Sold Out</Badge>
                      </div>
                    )}
                  </div>

                  <div className="mt-4">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-bold text-text-main transition-colors group-hover:text-accent-hover">
                        {item.name}
                      </h3>
                      <Badge variant="neutral" className="shrink-0 rounded-lg">
                        {item.category}
                      </Badge>
                    </div>
                    <p className="mt-2 line-clamp-2 text-xs leading-5 text-brand-muted">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-border-soft pt-3">
                  <div>
                    {item.discountPrice != null ? (
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-lg font-black text-brand-primary">
                          {currency}
                          {item.discountPrice}
                        </span>
                        <span className="text-xs text-brand-muted line-through">
                          {currency}
                          {item.price}
                        </span>
                      </div>
                    ) : (
                      <span className="text-lg font-black text-brand-primary">
                        {currency}
                        {item.price}
                      </span>
                    )}
                  </div>
                  {item.preparationTime && (
                    <div className="flex items-center gap-1 text-xs font-medium text-brand-muted">
                      <Clock size={13} />
                      <span>{item.preparationTime}m</span>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {selectedItem && (
          <motion.div
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              setSelectedItem(null);
              setQuantity(1);
              setSpecialInstructions("");
            }}
          >
            <motion.div
              className="w-full max-w-lg rounded-t-3xl bg-surface-white p-6 shadow-2xl sm:rounded-3xl"
              initial={{ opacity: 0, y: 28, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.98 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              onClick={(event) => event.stopPropagation()}
            >
              <div className="relative">
                <button
                  onClick={() => {
                    setSelectedItem(null);
                    setQuantity(1);
                    setSpecialInstructions("");
                  }}
                  className="absolute right-0 top-0 z-10 rounded-full bg-surface-cream p-2 text-brand-muted transition-colors hover:bg-border-soft"
                >
                  <X size={18} />
                </button>
                <div className="h-56 w-full overflow-hidden rounded-2xl bg-surface-cream">
                  {selectedItem.imageUrl ? (
                    <img
                      src={selectedItem.imageUrl}
                      alt={selectedItem.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-brand-secondary">
                      <Utensils size={48} />
                    </div>
                  )}
                </div>
                <div className="mt-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-xl font-bold text-text-main">{selectedItem.name}</h2>
                    <Badge variant="neutral" className="rounded-lg">
                      {selectedItem.category}
                    </Badge>
                  </div>
                  <p className="mt-2 text-xs leading-5 text-brand-muted">
                    {selectedItem.description}
                  </p>
                  <div className="mt-5 flex items-center justify-between border-t border-border-soft pt-4">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="rounded-xl border border-border-soft p-2 text-brand-muted transition hover:bg-surface-cream"
                      >
                        <Minus size={16} />
                      </button>
                      <span className="text-sm font-bold">{quantity}</span>
                      <button
                        onClick={() => setQuantity((q) => q + 1)}
                        className="rounded-xl border border-border-soft p-2 text-brand-muted transition hover:bg-surface-cream"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-medium text-brand-muted">Total Amount</p>
                      <p className="text-xl font-black text-brand-primary">
                        {currency}
                        {((selectedItem.discountPrice ?? selectedItem.price) * quantity).toFixed(0)}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <label className="mb-1 block text-[11px] font-semibold text-brand-muted">
                      Chef Instructions / Customization (Optional):
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Less spicy, no onions, extra dressing..."
                      value={specialInstructions}
                      onChange={(e) => setSpecialInstructions(e.target.value)}
                      className="w-full rounded-xl border border-border-soft bg-surface-warm px-3.5 py-2 text-xs text-text-main outline-none focus:border-accent-gold"
                    />
                  </div>
                  <button
                    onClick={handleConfirmOrder}
                    data-testid="add-to-cart-button"
                    className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-brand-primary py-3.5 text-sm font-bold text-white shadow-lg shadow-brand-primary/10 transition hover:bg-accent-hover"
                  >
                    <CheckCircle2 size={18} />
                    Add to Cart / Confirm Selection
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

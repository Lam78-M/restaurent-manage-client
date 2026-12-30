"use client";

import { useState } from "react";
import { Flame, Search, Plus, Minus, X, Clock, CheckCircle2 } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useMenuData } from "@/components/shared/useMenuData";
import { PizzaHomePage } from "./Layout";
import type { MenuItem, PublicRestaurantConfig } from "@/lib/types";

export function PizzaHomePageContainer({
  restaurant,
}: {
  restaurant: PublicRestaurantConfig;
}) {
  const { featuredItems, loading, addItemToOrder } = useMenuData(restaurant.slug);
  return (
    <PizzaHomePage
      restaurant={restaurant}
      featuredItems={featuredItems}
      loading={loading}
      onQuickAdd={(item) => addItemToOrder(item, 1)}
    />
  );
}

export function PizzaMenuView({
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

  const [activeItem, setActiveItem] = useState<MenuItem | null>(null);
  const [qty, setQty] = useState(1);
  const [notes, setNotes] = useState("");

  return (
    <div className="min-h-screen bg-surface-warm text-text-main">
      {/* Banner header */}
      <div className="bg-[#1b110f] px-5 py-10 text-white sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-accent-gold">
              <Flame size={13} /> Brick-Oven Menu
            </span>
            <h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">
              Hand-Stretched Pizzas & Sides
            </h1>
            {sessionInfo && (
              <p className="mt-2 inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-white/90">
                Table {sessionInfo.tableNo} • {sessionInfo.guestId}
              </p>
            )}
          </div>
          <div className="relative w-full md:w-80">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50" />
            <input
              type="text"
              placeholder="Search pizzas, sides, drinks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-full border border-white/15 bg-white/10 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-white/50 outline-none focus:border-accent-gold"
            />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        {/* Category tabs */}
        <div className="no-scrollbar mb-8 flex gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`whitespace-nowrap rounded-full px-5 py-2 text-xs font-black uppercase tracking-wider transition ${
                selectedCategory === cat
                  ? "bg-accent-gold text-white shadow-md"
                  : "border border-border-soft bg-surface-white text-brand-primary hover:border-accent-gold"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Bistro two-column ticket grid */}
        {loading ? (
          <p className="py-16 text-center text-sm text-brand-muted">Firing up the menu...</p>
        ) : filteredItems.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border-soft bg-surface-white py-16 text-center text-sm text-brand-muted">
            No items match your search.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredItems.map((item) => {
              const available = item.availability === "Available";
              return (
                <div
                  key={item._id}
                  onClick={() => {
                    if (!available) return;
                    setActiveItem(item);
                    setQty(1);
                    setNotes("");
                  }}
                  className={`flex gap-4 rounded-2xl border border-border-soft bg-surface-white p-4 shadow-xs transition ${
                    available
                      ? "cursor-pointer hover:border-accent-gold hover:shadow-md"
                      : "opacity-55 cursor-not-allowed"
                  }`}
                >
                  <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-surface-cream text-accent-gold">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
                    ) : (
                      <Flame size={30} />
                    )}
                  </div>
                  <div className="flex flex-1 flex-col justify-between min-w-0">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="truncate text-base font-black text-brand-primary">
                          {item.name}
                        </h3>
                        <span className="shrink-0 rounded-full bg-surface-cream px-2.5 py-0.5 text-[10px] font-bold text-brand-muted">
                          {item.foodType}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs text-brand-muted">
                        {item.description}
                      </p>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-baseline gap-2">
                        <span className="text-lg font-black text-accent-gold">
                          {currency}
                          {item.discountPrice ?? item.price}
                        </span>
                        {item.discountPrice != null && (
                          <span className="text-xs text-brand-muted line-through">
                            {currency}
                            {item.price}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        {item.preparationTime && (
                          <span className="flex items-center gap-1 text-[11px] font-semibold text-brand-muted">
                            <Clock size={12} /> {item.preparationTime}m
                          </span>
                        )}
                        {available ? (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              addItemToOrder(item, 1);
                            }}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-primary text-white transition hover:bg-accent-gold cursor-pointer"
                            aria-label={`Add ${item.name}`}
                          >
                            <Plus size={16} />
                          </button>
                        ) : (
                          <span className="text-[10px] font-black text-rose-600 uppercase">
                            Sold Out
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <AnimatePresence>
        {activeItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveItem(null)}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-0 sm:items-center sm:p-4"
          >
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-t-3xl bg-surface-white p-6 shadow-2xl sm:rounded-3xl"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[11px] font-black uppercase tracking-wider text-accent-gold">
                    {activeItem.category}
                  </span>
                  <h2 className="text-xl font-black text-brand-primary">{activeItem.name}</h2>
                </div>
                <button
                  onClick={() => setActiveItem(null)}
                  className="rounded-full bg-surface-cream p-2 text-brand-primary"
                >
                  <X size={16} />
                </button>
              </div>
              <p className="mt-2 text-xs leading-5 text-brand-muted">{activeItem.description}</p>
              <div className="mt-4">
                <label className="mb-1 block text-xs font-bold text-brand-primary">
                  Crust / Topping Note (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Extra crispy crust, chili flakes on side..."
                  className="w-full rounded-xl border border-border-soft bg-surface-warm px-3.5 py-2.5 text-xs outline-none focus:border-accent-gold"
                />
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-border-soft pt-4">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="rounded-full border border-border-soft p-2"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="font-black">{qty}</span>
                  <button
                    onClick={() => setQty((q) => q + 1)}
                    className="rounded-full border border-border-soft p-2"
                  >
                    <Plus size={14} />
                  </button>
                </div>
                <span className="text-2xl font-black text-accent-gold">
                  {currency}
                  {((activeItem.discountPrice ?? activeItem.price) * qty).toFixed(0)}
                </span>
              </div>
              <button
                onClick={() => {
                  if (addItemToOrder(activeItem, qty, notes)) setActiveItem(null);
                }}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-accent-gold py-3.5 text-sm font-black text-white hover:bg-accent-hover cursor-pointer"
              >
                <CheckCircle2 size={18} /> Add to Order
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

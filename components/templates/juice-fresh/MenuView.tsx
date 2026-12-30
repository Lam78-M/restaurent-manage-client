"use client";

import { useState } from "react";
import { Leaf, Search, Plus, Minus, X, CheckCircle2 } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useMenuData } from "@/components/shared/useMenuData";
import { JuiceHomePage } from "./Layout";
import type { MenuItem, PublicRestaurantConfig } from "@/lib/types";

export function JuiceHomePageContainer({
  restaurant,
}: {
  restaurant: PublicRestaurantConfig;
}) {
  const { featuredItems, loading, addItemToOrder } = useMenuData(restaurant.slug);
  return (
    <JuiceHomePage
      restaurant={restaurant}
      featuredItems={featuredItems}
      loading={loading}
      onQuickAdd={(item) => addItemToOrder(item, 1)}
    />
  );
}

export function JuiceMenuView({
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
    <div className="min-h-screen bg-surface-warm px-5 py-8 text-text-main">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-col gap-4 rounded-[2rem] bg-surface-cream p-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-black text-brand-primary">Fresh Bar Menu</h1>
            <p className="mt-1 text-xs text-brand-muted">
              Cold-pressed juices, green detox blends, smoothies & immunity shots.
            </p>
            {sessionInfo && (
              <span className="mt-2 inline-block rounded-full bg-surface-white px-3 py-1 text-xs font-bold text-brand-primary">
                Table {sessionInfo.tableNo} • {sessionInfo.guestId}
              </span>
            )}
          </div>
          <div className="relative w-full md:w-72">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-muted" />
            <input
              type="text"
              placeholder="Search juices, bowls..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-full border border-border-soft bg-surface-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-accent-gold"
            />
          </div>
        </div>

        <div className="no-scrollbar mb-7 flex gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`whitespace-nowrap rounded-full px-5 py-2 text-xs font-black transition ${
                selectedCategory === cat
                  ? "bg-brand-primary text-white shadow-sm"
                  : "border border-border-soft bg-surface-white text-brand-primary hover:bg-surface-cream"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="py-16 text-center text-sm text-brand-muted">Loading fresh pours...</p>
        ) : filteredItems.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border-soft bg-surface-white py-16 text-center text-sm text-brand-muted">
            No drinks found for that filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
                  className={`flex flex-col justify-between rounded-[2rem] border border-border-soft bg-surface-white p-5 shadow-xs transition ${
                    available
                      ? "cursor-pointer hover:-translate-y-1 hover:shadow-lg"
                      : "opacity-55 cursor-not-allowed"
                  }`}
                >
                  <div>
                    <div className="mb-4 flex h-40 items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br from-[#e5f5ec] to-[#fef3c7]/60 text-brand-primary">
                      {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
                      ) : (
                        <Leaf size={42} className="text-brand-primary/65" />
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-surface-cream px-2.5 py-0.5 text-[10px] font-black text-brand-primary">
                        {item.category}
                      </span>
                      <span className="text-[10px] font-bold text-emerald-700">{item.foodType}</span>
                    </div>
                    <h3 className="mt-2 text-lg font-black text-brand-primary">{item.name}</h3>
                    <p className="mt-1 line-clamp-2 text-xs text-brand-muted">{item.description}</p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-border-soft pt-3">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-xl font-black text-brand-primary">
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
                    {available ? (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          addItemToOrder(item, 1);
                        }}
                        className="rounded-full bg-accent-gold px-4 py-2 text-xs font-black text-brand-primary transition hover:bg-accent-hover hover:text-white cursor-pointer"
                      >
                        + Add
                      </button>
                    ) : (
                      <span className="text-[11px] font-bold text-rose-600">Sold Out</span>
                    )}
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
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 sm:items-center sm:p-4"
          >
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-t-[2rem] bg-surface-white p-6 shadow-2xl sm:rounded-[2rem]"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[11px] font-black text-accent-hover">{activeItem.category}</span>
                  <h2 className="text-xl font-black text-brand-primary">{activeItem.name}</h2>
                </div>
                <button
                  onClick={() => setActiveItem(null)}
                  className="rounded-full bg-surface-cream p-2 text-brand-primary"
                >
                  <X size={16} />
                </button>
              </div>
              <p className="mt-2 text-xs text-brand-muted">{activeItem.description}</p>
              <div className="mt-4">
                <label className="mb-1 block text-xs font-bold text-brand-primary">
                  Ice / Sweetness Preference (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. No ice, extra ginger, chia seeds..."
                  className="w-full rounded-2xl border border-border-soft bg-surface-warm px-3.5 py-2.5 text-xs outline-none focus:border-accent-gold"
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
                <span className="text-2xl font-black text-brand-primary">
                  {currency}
                  {((activeItem.discountPrice ?? activeItem.price) * qty).toFixed(0)}
                </span>
              </div>
              <button
                onClick={() => {
                  if (addItemToOrder(activeItem, qty, notes)) setActiveItem(null);
                }}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-brand-primary py-3.5 text-sm font-black text-white hover:bg-brand-dark cursor-pointer"
              >
                <CheckCircle2 size={18} /> Add to Fresh Bag
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

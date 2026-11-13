"use client";

import {
  getGuestId,
  getGuestSessionData,
  initializeGuestSession,
} from "@/lib/guest-session";
import { API_ROUTES } from "@/lib/api-config";

import { useEffect, useState } from "react";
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
import toast from "react-hot-toast";
import Badge from "@/components/ui/Badge";

interface MenuItem {
  _id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  discountPrice?: number;
  preparationTime?: number;
  foodType: string;
  availability: string;
  featured: boolean;
  imageUrl?: string;
}

export default function UserMenuPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [specialInstructions, setSpecialInstructions] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sessionInfo, setSessionInfo] = useState<{ tableNo: string; guestId: string } | null>(null);

  // =========================================
  // Initialize Guest Session + Load Menu Items
  // =========================================

  useEffect(() => {
    let active = true;

    // Step 1: Initialize Guest Session
    const session = initializeGuestSession();
    if (session) {
      setSessionInfo({ tableNo: session.tableNo, guestId: session.guestId });
    }

    // Step 2: Load Menu Items
    const loadMenuItems = async () => {
      try {
        const res = await fetch(API_ROUTES.MENU_ITEMS);

        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(
            data.message || "Could not load menu items."
          );
        }

        if (active) {
          setItems(data.data);
        }
      } catch (err) {
        console.error("Error fetching menu items:", err);

        if (active) {
          toast.error(
            err instanceof Error
              ? err.message
              : "Could not load menu items."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadMenuItems();

    return () => {
      active = false;
    };
  }, []);

  // =========================================
  // Categories
  // =========================================

  const categories = [
    "All",
    ...Array.from(
      new Set(items.map((item) => item.category))
    ),
  ];

  // =========================================
  // Search + Category Filter
  // =========================================

  const filteredItems = items.filter((item) => {
    const matchesCategory =
      selectedCategory === "All" ||
      item.category === selectedCategory;

    const matchesSearch =
      item.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      item.description
        .toLowerCase()
        .includes(searchQuery.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  // =========================================
  // Handle Order Confirmation
  // =========================================

  const handleConfirmOrder = async () => {
    if (!selectedItem || isSubmitting) return;

    // Step 1: Get Guest Session Data from sessionStorage
    const sessionData = getGuestSessionData();
    const guestId = sessionData.guestId;
    const tableNo = sessionData.tableNo;
    const sessionId = sessionData.sessionId;

    if (!guestId) {
      toast.error(
        "Guest session not found. Please refresh the page."
      );
      return;
    }

    // Step 2: Check Item Availability
    if (selectedItem.availability !== "Available") {
      toast.error("Sorry! This item is currently unavailable.");
      return;
    }

    try {
      setIsSubmitting(true);

      // Step 3: Calculate Price
      const finalPrice =
        selectedItem.discountPrice ?? selectedItem.price;

      const totalAmount = finalPrice * quantity;

      // Step 4: Create Order Payload with Table & Session
      const orderPayload = {
        guestId: guestId,
        tableNo: tableNo,
        sessionId: sessionId,
        itemId: selectedItem._id,
        name: selectedItem.name,
        price: finalPrice,
        quantity: quantity,
        totalAmount: totalAmount,
        imageUrl: selectedItem.imageUrl || "",
        specialInstructions: specialInstructions.trim() || undefined,
      };

      // Step 5: Send Order to Backend
      const res = await fetch(API_ROUTES.CONFIRMED_ITEMS, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(orderPayload),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(
          data.message || "Failed to confirm order."
        );
      }

      // Step 6: Success
      toast.success(
        `Successfully confirmed ${quantity}x ${selectedItem.name}!`
      );

      // Step 7: Reset Modal and Quantity
      setSelectedItem(null);
      setQuantity(1);
      setSpecialInstructions("");
    } catch (err) {
      console.error("Order submission error:", err);

      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to submit order. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // =========================================
  // Main UI
  // =========================================

  return (
    <div className="min-h-screen bg-surface-warm px-4 py-6 text-text-main md:px-8 md:py-10">
      <div className="mx-auto max-w-7xl">

        {/* Top Controls */}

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
                Freshly prepared delicious food & drinks
              </p>
            </div>

            {/* Search Bar */}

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

          {/* Category Filter Pills */}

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

        {/* Menu Card Grid */}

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
                  {/* Food Image */}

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

                    {/* Food Badges */}

                    <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                      {item.featured && (
                        <Badge variant="brand" className="shadow-sm">
                          <Star
                            size={11}
                            className="fill-accent-gold text-accent-hover"
                          />
                          Featured
                        </Badge>
                      )}

                      <Badge variant="neutral" className="shadow-sm">
                        {item.foodType}
                      </Badge>
                    </div>

                    {/* Availability */}

                    {item.availability === "Available" ? (
                      <div className="absolute right-3 top-3">
                        <Badge variant="success">
                          Available
                        </Badge>
                      </div>
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-[2px]">
                        <Badge variant="danger">
                          Sold Out
                        </Badge>
                      </div>
                    )}
                  </div>

                  {/* Food Information */}

                  <div className="mt-4">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-bold text-text-main transition-colors group-hover:text-accent-hover">
                        {item.name}
                      </h3>

                      <Badge
                        variant="neutral"
                        className="shrink-0 rounded-lg"
                      >
                        {item.category}
                      </Badge>
                    </div>

                    <p className="mt-2 line-clamp-2 text-xs leading-5 text-brand-muted">
                      {item.description}
                    </p>
                  </div>
                </div>

                {/* Price + Preparation Time */}

                <div className="mt-5 flex items-center justify-between border-t border-border-soft pt-3">
                  <div>
                    {item.discountPrice != null ? (
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-lg font-black text-brand-primary">
                          ৳{item.discountPrice}
                        </span>

                        <span className="text-xs text-brand-muted line-through">
                          ৳{item.price}
                        </span>
                      </div>
                    ) : (
                      <span className="text-lg font-black text-brand-primary">
                        ৳{item.price}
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

      {/* ===================================== */}
      {/* Quick View Modal */}
      {/* ===================================== */}

      <AnimatePresence>
        {selectedItem && (
          <motion.div
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              if (!isSubmitting) {
                setSelectedItem(null);
                setQuantity(1);
                setSpecialInstructions("");
              }
            }}
          >
            <motion.div
              className="w-full max-w-lg rounded-t-3xl bg-surface-white p-6 shadow-2xl sm:rounded-3xl"
              initial={{ opacity: 0, y: 28, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.98 }}
              transition={{
                duration: 0.22,
                ease: "easeOut",
              }}
              onClick={(event) => event.stopPropagation()}
            >
              <div className="relative">

                {/* Close Button */}

                <button
                  onClick={() => {
                    if (!isSubmitting) {
                      setSelectedItem(null);
                      setQuantity(1);
                      setSpecialInstructions("");
                    }
                  }}
                  disabled={isSubmitting}
                  className="absolute right-0 top-0 z-10 rounded-full bg-surface-cream p-2 text-brand-muted transition-colors hover:bg-border-soft disabled:opacity-50"
                >
                  <X size={18} />
                </button>

                {/* Selected Food Image */}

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

                {/* Selected Food Information */}

                <div className="mt-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-xl font-bold text-text-main">
                      {selectedItem.name}
                    </h2>

                    <Badge
                      variant="neutral"
                      className="rounded-lg"
                    >
                      {selectedItem.category}
                    </Badge>
                  </div>

                  <p className="mt-2 text-xs leading-5 text-brand-muted">
                    {selectedItem.description}
                  </p>

                  {/* Quantity + Total Amount */}

                  <div className="mt-5 flex items-center justify-between border-t border-border-soft pt-4">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() =>
                          setQuantity((q) => Math.max(1, q - 1))
                        }
                        disabled={isSubmitting}
                        className="rounded-xl border border-border-soft p-2 text-brand-muted transition hover:bg-surface-cream disabled:opacity-50"
                      >
                        <Minus size={16} />
                      </button>

                      <span className="text-sm font-bold">
                        {quantity}
                      </span>

                      <button
                        onClick={() =>
                          setQuantity((q) => q + 1)
                        }
                        disabled={isSubmitting}
                        className="rounded-xl border border-border-soft p-2 text-brand-muted transition hover:bg-surface-cream disabled:opacity-50"
                      >
                        <Plus size={16} />
                      </button>
                    </div>

                    <div className="text-right">
                      <p className="text-[10px] font-medium text-brand-muted">
                        Total Amount
                      </p>

                      <p className="text-xl font-black text-brand-primary">
                        ৳
                        {(
                          (selectedItem.discountPrice ??
                            selectedItem.price) * quantity
                        ).toFixed(0)}
                      </p>
                    </div>
                  </div>

                  {/* Special Instructions */}
                  <div className="mt-4">
                    <label className="block text-[11px] font-semibold text-brand-muted mb-1">
                      Chef Instructions / Customization (Optional):
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Less spicy, no onions, extra dressing..."
                      value={specialInstructions}
                      onChange={(e) => setSpecialInstructions(e.target.value)}
                      disabled={isSubmitting}
                      className="w-full rounded-xl border border-border-soft bg-surface-warm px-3.5 py-2 text-xs text-text-main outline-none focus:border-accent-gold"
                    />
                  </div>

                  {/* Confirm Order Button */}

                  <button
                    onClick={handleConfirmOrder}
                    disabled={isSubmitting}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-primary py-3.5 text-sm font-bold text-white shadow-lg shadow-brand-primary/10 transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <CheckCircle2 size={18} />

                    {isSubmitting
                      ? "Confirming..."
                      : "Confirm Selection"}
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
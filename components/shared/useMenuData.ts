"use client";

import { useEffect, useState, useMemo } from "react";
import toast from "react-hot-toast";
import { getPublicTenantApi } from "@/lib/api-config";
import { initializeGuestSession } from "@/lib/guest-session";
import { useCart } from "@/lib/cart-context";
import type { MenuItem } from "@/lib/types";

export function useMenuData(slug: string) {
  const { addToCart } = useCart();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sessionInfo, setSessionInfo] = useState<{ tableNo: string; guestId: string } | null>(
    null
  );

  useEffect(() => {
    let active = true;
    const api = getPublicTenantApi(slug);

    const session = initializeGuestSession(slug);
    if (session && active) {
      window.setTimeout(() => {
        if (active) setSessionInfo({ tableNo: session.tableNo, guestId: session.guestId });
      }, 0);
    }

    const load = async () => {
      try {
        const res = await fetch(api.MENU_ITEMS, { cache: "no-store" });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.message || "Could not load menu items.");
        }
        if (active) setItems(data.data);
      } catch (err) {
        console.error("Error fetching menu items:", err);
        if (active) {
          toast.error(err instanceof Error ? err.message : "Could not load menu items.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [slug]);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(items.map((item) => item.category)))],
    [items]
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchesCategory =
        selectedCategory === "All" || item.category === selectedCategory;
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [items, selectedCategory, searchQuery]);

  const featuredItems = useMemo(
    () => items.filter((item) => item.featured && item.availability === "Available").slice(0, 4),
    [items]
  );

  const addItemToOrder = (item: MenuItem, quantity = 1, specialInstructions = "") => {
    if (item.availability !== "Available") {
      toast.error("Sorry! This item is currently unavailable.");
      return false;
    }
    const finalPrice = item.discountPrice ?? item.price;
    addToCart({
      itemId: item._id,
      name: item.name,
      price: finalPrice,
      quantity,
      imageUrl: item.imageUrl || "",
      specialInstructions: specialInstructions.trim() || undefined,
    });
    toast.success(`Added ${quantity}x ${item.name} to My Order!`);
    return true;
  };

  return {
    items,
    loading,
    categories,
    filteredItems,
    featuredItems,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    sessionInfo,
    addItemToOrder,
  };
}

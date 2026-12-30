"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  Plus,
  Trash2,
  Edit3,
  Eye,
  ToggleLeft,
  ToggleRight,
  X,
  Save,
} from "lucide-react";
import Badge from "@/components/ui/Badge";
import { getManagerTenantApi } from "@/lib/api-config";
import { useRestaurant } from "@/lib/restaurant-context";
import type { MenuItem } from "@/lib/types";

export default function TenantManageItemsPage() {
  const { slug, currency } = useRestaurant();
  const api = getManagerTenantApi(slug);

  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

  useEffect(() => {
    let active = true;
    const loadItems = async () => {
      try {
        const res = await fetch(api.MENU_ITEMS, { cache: "no-store" });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.message || "Could not load menu items.");
        }
        if (active) setItems(data.data);
      } catch (err) {
        if (active) toast.error(err instanceof Error ? err.message : "Could not load menu items.");
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadItems();
    return () => {
      active = false;
    };
  }, [api.MENU_ITEMS]);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this menu item?")) return;
    try {
      const res = await fetch(api.MENU_ITEM_BY_ID(id), { method: "DELETE" });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || "Failed to delete item.");
      setItems((prev) => prev.filter((item) => item._id !== id));
      toast.success("Menu item deleted.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete item.");
    }
  };

  const toggleAvailability = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === "Available" ? "Unavailable" : "Available";
    try {
      const res = await fetch(api.MENU_ITEM_BY_ID(id), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ availability: newStatus }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || "Failed to update status.");
      setItems((prev) =>
        prev.map((item) => (item._id === id ? { ...item, availability: newStatus } : item))
      );
      toast.success(`Item marked ${newStatus.toLowerCase()}.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update status.");
    }
  };

  const handleUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    try {
      const res = await fetch(api.MENU_ITEM_BY_ID(editingItem._id), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editingItem.name,
          price: editingItem.price,
          category: editingItem.category,
          description: editingItem.description,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setItems((prev) => prev.map((it) => (it._id === editingItem._id ? editingItem : it)));
        setEditingItem(null);
        toast.success("Menu item updated.");
      } else {
        toast.error(data.message || "Failed to update item.");
      }
    } catch {
      toast.error("Error updating item.");
    }
  };

  const inputClass =
    "w-full rounded-xl border border-border-soft bg-surface-white px-3 py-2 text-xs text-text-main outline-none focus:border-accent-gold";

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold text-brand-primary md:text-2xl">
            Menu Management ({items.length} Items)
          </h1>
          <p className="mt-1 text-xs text-brand-muted">
            Manage items, availability, pricing & edits isolated to /{slug}.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href={`/${slug}/menu`}
            target="_blank"
            className="flex items-center gap-1.5 rounded-xl border border-border-soft bg-surface-white px-3.5 py-2 text-xs font-semibold text-brand-primary shadow-sm"
          >
            <Eye size={15} /> Public Menu
          </Link>
          <Link
            href={`/${slug}/manager/add-new-items`}
            className="flex items-center gap-1.5 rounded-xl bg-brand-primary px-3.5 py-2 text-xs font-bold text-white shadow-md hover:bg-accent-hover"
          >
            <Plus size={16} /> Add New Item
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center text-xs text-brand-muted">Loading menu items...</div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-soft bg-surface-white py-12 text-center text-xs text-brand-muted">
          No menu items yet for this restaurant.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div
              key={item._id}
              className="flex flex-col justify-between rounded-2xl border border-border-soft bg-surface-white p-4 shadow-sm"
            >
              <div>
                <div className="relative mb-3 h-36 w-full overflow-hidden rounded-xl bg-surface-cream">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-brand-muted">
                      No Image
                    </div>
                  )}
                  <Badge
                    variant={item.availability === "Available" ? "success" : "danger"}
                    className="absolute right-2 top-2"
                  >
                    {item.availability}
                  </Badge>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-text-main">{item.name}</h3>
                  <Badge variant="neutral" className="rounded-md px-2 py-0.5 text-[10px]">
                    {item.category}
                  </Badge>
                </div>
                <p className="mt-1 line-clamp-2 text-[11px] text-brand-muted">{item.description}</p>
                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className="font-bold text-text-main">
                    {currency}
                    {item.discountPrice ?? item.price}
                  </span>
                  <span className="text-[10px] text-brand-muted">
                    {item.foodType} • {item.preparationTime || 0}m
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border-soft pt-3">
                <button
                  onClick={() => toggleAvailability(item._id, item.availability)}
                  className="flex items-center gap-1 text-[11px] font-semibold text-brand-muted cursor-pointer"
                >
                  {item.availability === "Available" ? (
                    <ToggleRight size={18} className="text-status-success-text" />
                  ) : (
                    <ToggleLeft size={18} className="text-brand-secondary" />
                  )}
                  {item.availability}
                </button>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setEditingItem(item)}
                    className="rounded-lg p-1.5 text-brand-primary hover:bg-surface-cream cursor-pointer"
                    title="Edit Item"
                  >
                    <Edit3 size={15} />
                  </button>
                  <button
                    onClick={() => handleDelete(item._id)}
                    className="rounded-lg p-1.5 text-status-danger-text hover:bg-status-danger-bg cursor-pointer"
                    title="Delete Item"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {editingItem && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="w-full max-w-lg rounded-2xl bg-surface-white p-6 shadow-2xl"
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
            >
              <div className="flex items-center justify-between border-b border-border-soft pb-3">
                <h2 className="text-base font-bold">Edit Menu Item</h2>
                <button onClick={() => setEditingItem(null)} className="rounded-lg p-1 text-brand-muted">
                  <X size={18} />
                </button>
              </div>
              <form onSubmit={handleUpdateSubmit} className="mt-4 space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-brand-primary">Name</label>
                  <input
                    type="text"
                    value={editingItem.name}
                    onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                    className={inputClass}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-brand-primary">
                      Price ({currency})
                    </label>
                    <input
                      type="number"
                      value={editingItem.price}
                      onChange={(e) =>
                        setEditingItem({ ...editingItem, price: parseFloat(e.target.value) || 0 })
                      }
                      className={inputClass}
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-brand-primary">
                      Category
                    </label>
                    <input
                      type="text"
                      value={editingItem.category}
                      onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                      className={inputClass}
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-brand-primary">
                    Description
                  </label>
                  <textarea
                    rows={2}
                    value={editingItem.description}
                    onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                    className={`${inputClass} resize-none`}
                    required
                  />
                </div>
                <div className="mt-4 flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingItem(null)}
                    className="rounded-xl border border-border-soft px-4 py-2 text-xs font-semibold text-brand-muted"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex items-center gap-1 rounded-xl bg-brand-primary px-4 py-2 text-xs font-bold text-white cursor-pointer"
                  >
                    <Save size={14} /> Update Item
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

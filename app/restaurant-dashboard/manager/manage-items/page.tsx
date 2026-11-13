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
import { API_ROUTES } from "@/lib/api-config";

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

export default function AdminMenuManagementPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

  useEffect(() => {
    let active = true;

    const loadItems = async () => {
      try {
        const res = await fetch(API_ROUTES.MENU_ITEMS);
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

    void loadItems();
    return () => {
      active = false;
    };
  }, []);

  // Delete Item
  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this menu item?")) return;

    try {
      const res = await fetch(API_ROUTES.MENU_ITEM_BY_ID(id), {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to delete item.");
      }
      setItems((prev) => prev.filter((item) => item._id !== id));
      toast.success("Menu item deleted.");
    } catch (err) {
      console.error("Error deleting menu item:", err);
      toast.error(err instanceof Error ? err.message : "Failed to delete item.");
    }
  };

  // Toggle Availability
  const toggleAvailability = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === "Available" ? "Unavailable" : "Available";

    try {
      const targetItem = items.find((i) => i._id === id);
      if (!targetItem) return;

      const res = await fetch(API_ROUTES.MENU_ITEM_BY_ID(id), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...targetItem, availability: newStatus }),
      });

      const data = await res.json();
      if (!res.ok || data.success === false) {
        throw new Error(data.message || "Failed to update item status.");
      }
      setItems((prev) =>
        prev.map((item) =>
          item._id === id ? { ...item, availability: newStatus } : item
        )
      );
      toast.success(`Item marked ${newStatus.toLowerCase()}.`);
    } catch (err) {
      console.error("Error updating item status:", err);
      toast.error(err instanceof Error ? err.message : "Failed to update status.");
    }
  };

  // Update Menu Item Handler
  const handleUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    try {
      const res = await fetch(
        API_ROUTES.MENU_ITEM_BY_ID(editingItem._id),
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(editingItem),
        }
      );

      const data = await res.json();
      if (res.ok && data.success !== false) {
        setItems((prev) =>
          prev.map((item) => (item._id === editingItem._id ? editingItem : item))
        );
        setEditingItem(null);
        toast.success("Menu item updated successfully.");
      } else {
        toast.error(data.message || "Failed to update item.");
      }
    } catch (err) {
      console.error("Error updating menu item:", err);
      toast.error(err instanceof Error ? err.message : "Error updating item.");
    }
  };

  const inputClass =
    "w-full rounded-xl border border-border-soft bg-surface-white px-3 py-2 text-xs text-text-main outline-none transition focus:border-accent-gold focus:ring-4 focus:ring-accent-gold/20";

  return (
    <div className="min-h-screen bg-surface-warm p-4 md:p-8">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-xl font-bold text-brand-primary md:text-2xl">
              Manager Menu Control
            </h1>
            <p className="mt-1 text-xs text-brand-muted">
              Manage items, live status, pricing updates & menu deletion.
            </p>
          </div>

          <div className="flex gap-2">
            <Link
              href="/menu"
              target="_blank"
              className="flex items-center gap-1.5 rounded-xl border border-border-soft bg-surface-white px-3.5 py-2 text-xs font-semibold text-brand-primary shadow-sm transition-colors hover:bg-surface-cream"
            >
              <Eye size={15} /> Customer Menu
            </Link>

            <Link
              href="/restaurant-dashboard/manager/add-new-items"
              className="flex items-center gap-1.5 rounded-xl bg-brand-primary px-3.5 py-2 text-xs font-bold text-white shadow-md transition-colors hover:bg-accent-hover"
            >
              <Plus size={16} /> Add New Item
            </Link>
          </div>
        </div>

        {/* Manager Cards */}
        {loading ? (
          <div className="py-20 text-center text-xs text-brand-muted">Loading manager dashboard...</div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-border-soft bg-surface-white py-12 text-center text-xs text-brand-muted">
            No items in menu collection yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item, index) => (
              <motion.div
                key={item._id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: Math.min(index * 0.04, 0.2) }}
                className="flex flex-col justify-between rounded-2xl border border-border-soft bg-surface-white p-4 shadow-sm"
              >
                <div>
                  <div className="relative mb-3 h-36 w-full overflow-hidden rounded-xl bg-surface-cream">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-brand-muted">
                        No Image Attached
                      </div>
                    )}

                    <Badge
                      variant={item.availability === "Available" ? "success" : "danger"}
                      className="absolute right-2 top-2"
                    >
                      {item.availability}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-text-main">{item.name}</h3>
                    <Badge variant="neutral" className="rounded-md px-2 py-0.5 text-[10px]">
                      {item.category}
                    </Badge>
                  </div>

                  <p className="mt-1 line-clamp-2 text-[11px] text-brand-muted">
                    {item.description}
                  </p>

                  <div className="mt-3 flex items-center justify-between text-xs">
                    <span className="font-bold text-text-main">৳{item.price}</span>
                    <span className="text-[10px] text-brand-muted">
                      {item.foodType} • {item.preparationTime || 0}m
                    </span>
                  </div>
                </div>

                {/* Manager Actions Bar */}
                <div className="mt-4 flex items-center justify-between border-t border-border-soft pt-3">
                  <button
                    onClick={() => toggleAvailability(item._id, item.availability)}
                    className="flex items-center gap-1 text-[11px] font-semibold text-brand-muted"
                  >
                    {item.availability === "Available" ? (
                      <ToggleRight size={18} className="text-status-success-text" />
                    ) : (
                      <ToggleLeft size={18} className="text-brand-secondary" />
                    )}
                    Status
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setEditingItem(item)}
                      className="rounded-lg p-1.5 text-brand-primary transition-colors hover:bg-surface-cream"
                      title="Edit Item"
                    >
                      <Edit3 size={15} />
                    </button>
                    <button
                      onClick={() => handleDelete(item._id)}
                      className="rounded-lg p-1.5 text-status-danger-text transition-colors hover:bg-status-danger-bg"
                      title="Delete Item"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Edit Modal */}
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
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              <div className="flex items-center justify-between border-b border-border-soft pb-3">
                <h2 className="text-base font-bold text-text-main">Edit Menu Item</h2>
                <button
                  onClick={() => setEditingItem(null)}
                  className="rounded-lg p-1 text-brand-muted hover:bg-surface-cream"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleUpdateSubmit} className="mt-4 space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-brand-primary">Name</label>
                  <input
                    type="text"
                    value={editingItem.name}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, name: e.target.value })
                    }
                    className={inputClass}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-brand-primary">Price (৳)</label>
                    <input
                      type="number"
                      value={editingItem.price}
                      onChange={(e) =>
                        setEditingItem({
                          ...editingItem,
                          price: parseFloat(e.target.value),
                        })
                      }
                      className={inputClass}
                      required
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-brand-primary">Category</label>
                    <input
                      type="text"
                      value={editingItem.category}
                      onChange={(e) =>
                        setEditingItem({ ...editingItem, category: e.target.value })
                      }
                      className={inputClass}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-brand-primary">Description</label>
                  <textarea
                    rows={2}
                    value={editingItem.description}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, description: e.target.value })
                    }
                    className={`${inputClass} resize-none`}
                    required
                  />
                </div>

                <div className="mt-4 flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingItem(null)}
                    className="rounded-xl border border-border-soft px-4 py-2 text-xs font-semibold text-brand-muted transition-colors hover:bg-surface-cream"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex items-center gap-1 rounded-xl bg-brand-primary px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-accent-hover"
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
    </div>
  );
}
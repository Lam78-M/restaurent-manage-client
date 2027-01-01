"use client";

import { useEffect, useState, useCallback } from "react";
import { Tags, Plus, Trash2, Save } from "lucide-react";
import toast from "react-hot-toast";
import { getManagerTenantApi } from "@/lib/api-config";
import { useRestaurant } from "@/lib/restaurant-context";
import type { MenuCategory } from "@/lib/types";

export default function TenantCategoriesPage() {
  const { slug } = useRestaurant();
  const api = getManagerTenantApi(slug);

  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await fetch(api.CATEGORIES, { cache: "no-store" });
      const data = await res.json();
      if (res.ok && data.success) setCategories(data.data);
      else toast.error(data.message || "Could not load categories.");
    } catch {
      toast.error("Could not connect to server.");
    } finally {
      setLoading(false);
    }
  }, [api.CATEGORIES]);

  useEffect(() => {
    const t = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(t);
  }, [load]);

  const createCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const res = await fetch(api.CATEGORIES, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim(), description: description.trim() }),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      toast.success("Category created!");
      setName("");
      setDescription("");
      void load();
    } else {
      toast.error(data.message || "Failed to create category.");
    }
  };

  const toggleActive = async (cat: MenuCategory) => {
    try {
      const res = await fetch(api.CATEGORY_BY_ID(cat._id), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !cat.isActive }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        toast.success(`Category marked ${cat.isActive ? "hidden" : "active"}.`);
        void load();
      } else {
        toast.error(data.message || "Failed to update category.");
      }
    } catch {
      toast.error("Could not update category.");
    }
  };

  const removeCategory = async (id: string) => {
    if (!confirm("Delete this category?")) return;
    try {
      const res = await fetch(api.CATEGORY_BY_ID(id), { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        toast.success("Category deleted.");
        void load();
      } else {
        toast.error(data.message || "Failed to delete category.");
      }
    } catch {
      toast.error("Could not delete category.");
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-primary text-accent-gold">
          <Tags size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-black text-brand-primary">Menu Categories</h1>
          <p className="text-xs text-brand-muted">
            Manage isolated menu categories stored in MongoDB for /{slug}
          </p>
        </div>
      </div>

      <form
        onSubmit={createCategory}
        className="grid grid-cols-1 gap-3 rounded-3xl border border-border-soft bg-surface-white p-5 shadow-xs sm:grid-cols-3"
      >
        <input
          type="text"
          required
          placeholder="Category name (e.g. Signature Pizzas)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="rounded-xl border border-border-soft bg-surface-warm px-3.5 py-2.5 text-xs outline-none"
        />
        <input
          type="text"
          placeholder="Short description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="rounded-xl border border-border-soft bg-surface-warm px-3.5 py-2.5 text-xs outline-none"
        />
        <button
          type="submit"
          className="flex items-center justify-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2.5 text-xs font-bold text-white hover:bg-accent-hover cursor-pointer"
        >
          <Plus size={15} /> Add Category
        </button>
      </form>

      {loading ? (
        <p className="text-xs text-brand-muted">Loading categories...</p>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {categories.map((cat) => (
            <div
              key={cat._id}
              className="flex items-center justify-between rounded-2xl border border-border-soft bg-surface-white p-4 shadow-xs"
            >
              <div>
                <h3 className="text-sm font-black text-brand-primary">{cat.name}</h3>
                <p className="text-[11px] text-brand-muted">
                  /{cat.slug} • {cat.itemCount ?? 0} items
                </p>
                {cat.description && (
                  <p className="mt-1 text-xs text-brand-muted">{cat.description}</p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleActive(cat)}
                  className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-[10px] font-bold ${
                    cat.isActive ? "bg-emerald-100 text-emerald-800" : "bg-gray-100 text-gray-600"
                  }`}
                >
                  <Save size={11} /> {cat.isActive ? "Active" : "Hidden"}
                </button>
                <button
                  onClick={() => removeCategory(cat._id)}
                  className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

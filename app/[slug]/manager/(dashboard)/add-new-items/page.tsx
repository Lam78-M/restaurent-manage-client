"use client";

import { useState, useEffect, ChangeEvent, FormEvent, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { ArrowLeft, ImagePlus, X, Clock, Star, Save } from "lucide-react";
import { getManagerTenantApi } from "@/lib/api-config";
import { useRestaurant } from "@/lib/restaurant-context";
import type { MenuCategory } from "@/lib/types";

export default function TenantAddMenuItemPage() {
  const { slug, currency } = useRestaurant();
  const api = getManagerTenantApi(slug);
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [imagePreview, setImagePreview] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "",
    price: "",
    discountPrice: "",
    preparationTime: "15",
    foodType: "Non-Veg",
    availability: "Available",
    featured: false,
    imageUrl: "",
  });

  useEffect(() => {
    let active = true;
    fetch(api.CATEGORIES, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (active && d.success && Array.isArray(d.data)) {
          setCategories(d.data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [api.CATEGORIES]);

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = String(reader.result || "");
      setImagePreview(base64);
      setFormData((prev) => ({ ...prev, imageUrl: base64 }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch(api.MENU_ITEMS, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        toast.success("Menu item added successfully!");
        router.push(`/${slug}/manager/manage-items`);
      } else {
        toast.error(result.message || "Failed to add item.");
      }
    } catch {
      toast.error("Failed to connect to server.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-border-soft bg-surface-white px-4 py-3 text-sm text-text-main outline-none focus:border-accent-gold";
  const labelClass = "mb-2 block text-xs font-bold uppercase tracking-wider text-brand-primary";

  return (
    <div className="mx-auto max-w-4xl">
      <Link
        href={`/${slug}/manager/manage-items`}
        className="mb-4 inline-flex items-center gap-2 text-xs font-bold text-brand-muted hover:text-brand-primary"
      >
        <ArrowLeft size={16} /> Back to Menu Items
      </Link>

      <h1 className="text-2xl font-black text-brand-primary">Add New Menu Item</h1>
      <p className="mt-1 mb-6 text-xs text-brand-muted">
        Item will be saved strictly under <strong>/{slug}</strong>.
      </p>

      <form onSubmit={handleSubmit} className="space-y-6 rounded-3xl border border-border-soft bg-surface-white p-6 shadow-sm">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={labelClass}>Item Name *</label>
            <input
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Truffle Mushroom Pizza"
              className={inputClass}
            />
          </div>

          <div className="sm:col-span-2">
            <label className={labelClass}>Description *</label>
            <textarea
              required
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Ingredients, flavor notes..."
              className={`${inputClass} resize-none`}
            />
          </div>

          <div>
            <label className={labelClass}>Category *</label>
            <input
              required
              list="tenant-categories-list"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              placeholder="Select or type category"
              className={inputClass}
            />
            <datalist id="tenant-categories-list">
              {categories.map((cat) => (
                <option key={cat._id} value={cat.name} />
              ))}
            </datalist>
            <p className="mt-1 text-[11px] text-brand-muted">
              Choose an existing category or type a new one to create it automatically.
            </p>
          </div>

          <div>
            <label className={labelClass}>Food Type</label>
            <select
              value={formData.foodType}
              onChange={(e) => setFormData({ ...formData, foodType: e.target.value })}
              className={inputClass}
            >
              <option value="Non-Veg">Non-Veg</option>
              <option value="Veg">Vegetarian</option>
              <option value="Vegan">Vegan</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>Regular Price ({currency}) *</label>
            <input
              required
              type="number"
              min="0"
              step="0.01"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Discount Price ({currency})</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={formData.discountPrice}
              onChange={(e) => setFormData({ ...formData, discountPrice: e.target.value })}
              placeholder="Optional"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Availability</label>
            <select
              value={formData.availability}
              onChange={(e) => setFormData({ ...formData, availability: e.target.value })}
              className={inputClass}
            >
              <option value="Available">Available</option>
              <option value="Unavailable">Unavailable</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>Prep Time (minutes)</label>
            <div className="relative">
              <Clock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted" />
              <input
                type="number"
                min="1"
                value={formData.preparationTime}
                onChange={(e) => setFormData({ ...formData, preparationTime: e.target.value })}
                className={`${inputClass} pl-10`}
              />
            </div>
          </div>
        </div>

        <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-border-soft bg-surface-warm p-4">
          <span className="flex items-center gap-2 text-xs font-bold text-brand-primary">
            <Star size={16} className="text-accent-gold" /> Highlight as Featured Item
          </span>
          <input
            type="checkbox"
            checked={formData.featured}
            onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
            className="h-5 w-5 accent-brand-primary"
          />
        </label>

        <div>
          <label className={labelClass}>Image (Optional)</label>
          <label className="flex min-h-40 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border-soft bg-surface-warm p-5 text-center hover:border-accent-gold">
            {imagePreview ? (
              <div className="relative">
                <img src={imagePreview} alt="Preview" className="h-40 rounded-xl object-cover" />
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    setImagePreview("");
                    setFormData((p) => ({ ...p, imageUrl: "" }));
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                  className="absolute -right-2 -top-2 rounded-full bg-rose-600 p-1.5 text-white"
                >
                  <X size={14} />
                </button>
              </div>
            ) : (
              <>
                <ImagePlus size={28} className="text-brand-primary" />
                <span className="mt-2 text-xs font-semibold text-brand-muted">
                  Click to upload food image (PNG, JPG, WEBP)
                </span>
              </>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleImageChange}
              className="hidden"
            />
          </label>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-brand-primary py-3.5 text-sm font-bold text-white shadow-lg hover:bg-accent-hover disabled:opacity-60"
        >
          <Save size={18} />
          {isSubmitting ? "Saving..." : "Save Menu Item"}
        </button>
      </form>
    </div>
  );
}

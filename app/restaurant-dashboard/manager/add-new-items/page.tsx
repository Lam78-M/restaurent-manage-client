"use client";

import { useState, ChangeEvent, FormEvent, useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { API_ROUTES } from "@/lib/api-config";
import {
  ArrowLeft,
  ImagePlus,
  UploadCloud,
  X,
  Utensils,
  Clock,
  Star,
  Save,
  Tag,
} from "lucide-react";
import Badge from "@/components/ui/Badge";

export default function AddMenuItemPage() {
  const [imagePreview, setImagePreview] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "",
    price: "",
    discountPrice: "",
    preparationTime: "",
    foodType: "Non-Veg",
    availability: "Available",
    featured: false,
    imageUrl: "", // Optional Base64 or Link
  });

  // Handle image pick from PC Folder
  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file.");
      return;
    }

    // Convert file to Base64 String for easy saving & display without complex upload server
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      setImagePreview(base64String);
      setFormData((prev) => ({
        ...prev,
        imageUrl: base64String,
      }));
    };
    reader.onerror = () => toast.error("Could not read that image file.");
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setImagePreview("");
    setFormData((prev) => ({ ...prev, imageUrl: "" }));
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]:
        type === "checkbox"
          ? (e.target as HTMLInputElement).checked
          : value,
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Submit to backend
      const response = await fetch(API_ROUTES.MENU_ITEMS, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (response.ok && result.success !== false) {
        toast.success("Menu item successfully added!");
        console.log("Saved item:", result);
      } else {
        toast.error(result.message || "Failed to save item.");
      }
    } catch (error) {
      console.error("Submission error:", error);
      toast.error("Failed to connect to the server.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-border-soft bg-surface-white px-4 py-3 text-sm text-text-main outline-none transition placeholder:text-brand-muted focus:border-accent-gold focus:ring-4 focus:ring-accent-gold/20";

  const labelClass = "mb-2 block text-sm font-semibold text-brand-primary";

  return (
    <div className="min-h-screen bg-surface-warm px-4 py-6 md:px-8 md:py-8">
      <motion.div
        className="mx-auto max-w-6xl"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/restaurant-dashboard/manager/menu"
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-brand-muted transition hover:text-accent-hover"
          >
            <ArrowLeft size={17} />
            Back to Menu
          </Link>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="mb-2 flex items-center gap-2 text-brand-primary">
                <Utensils size={19} />
                <span className="text-xs font-bold uppercase tracking-widest">
                  Menu Management
                </span>
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-brand-primary md:text-3xl">
                Add New Menu Item
              </h1>

              <p className="mt-2 text-sm text-brand-muted">
                Add a new food or drink item to your restaurant menu.
              </p>
            </div>

            <Badge variant="info" className="rounded-xl px-4 py-3 text-sm">
              <Tag size={17} />
              New Menu Item
            </Badge>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Main Form */}
            <div className="space-y-6 lg:col-span-2">
              {/* Basic Information */}
              <section className="rounded-2xl border border-border-soft bg-surface-white p-5 shadow-sm md:p-7">
                <div className="mb-6">
                  <h2 className="text-lg font-bold text-text-main">
                    Basic Information
                  </h2>
                  <p className="mt-1 text-sm text-brand-muted">
                    Enter the basic details of your food item.
                  </p>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className={labelClass}>Item Name *</label>
                    <input
                      required
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="e.g. Chicken Burger"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Description *</label>
                    <textarea
                      required
                      rows={4}
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      placeholder="Describe your food item, ingredients and taste..."
                      className={`${inputClass} resize-none`}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label className={labelClass}>Category *</label>
                      <select
                        required
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        className={inputClass}
                      >
                        <option value="">Select category</option>
                        <option value="Burger">Burger</option>
                        <option value="Pizza">Pizza</option>
                        <option value="Rice">Rice & Biryani</option>
                        <option value="Chicken">Chicken</option>
                        <option value="Pasta">Pasta & Noodles</option>
                        <option value="Drinks">Drinks</option>
                        <option value="Dessert">Desserts</option>
                        <option value="Snacks">Snacks</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label className={labelClass}>Food Type</label>
                      <select
                        name="foodType"
                        value={formData.foodType}
                        onChange={handleChange}
                        className={inputClass}
                      >
                        <option value="Non-Veg">Non-Veg</option>
                        <option value="Veg">Vegetarian</option>
                        <option value="Vegan">Vegan</option>
                      </select>
                    </div>
                  </div>
                </div>
              </section>

              {/* Pricing */}
              <section className="rounded-2xl border border-border-soft bg-surface-white p-5 shadow-sm md:p-7">
                <div className="mb-6">
                  <h2 className="text-lg font-bold text-text-main">
                    Pricing Information
                  </h2>
                  <p className="mt-1 text-sm text-brand-muted">
                    Set the price and optional discount.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>Regular Price (৳) *</label>
                    <input
                      required
                      type="number"
                      min="0"
                      name="price"
                      value={formData.price}
                      onChange={handleChange}
                      placeholder="e.g. 250"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Discount Price (৳)</label>
                    <input
                      type="number"
                      min="0"
                      name="discountPrice"
                      value={formData.discountPrice}
                      onChange={handleChange}
                      placeholder="Optional"
                      className={inputClass}
                    />
                  </div>
                </div>
              </section>

              {/* Food Image Upload (OPTIONAL) */}
              <section className="rounded-2xl border border-border-soft bg-surface-white p-5 shadow-sm md:p-7">
                <div className="mb-6">
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-text-main">
                      Food Image
                    </h2>
                    <Badge variant="neutral" className="rounded-md px-2 py-0.5 text-xs">
                      Optional
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm text-brand-muted">
                    Select an image file from your PC folder (Optional).
                  </p>
                </div>

                {/* PC File Picker Trigger */}
                <label className="flex min-h-56 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border-soft bg-surface-warm p-5 text-center transition hover:border-accent-gold hover:bg-surface-cream">
                  {imagePreview ? (
                    <div className="relative w-full max-w-sm">
                      <img
                        src={imagePreview}
                        alt="Food preview"
                        className="h-52 w-full rounded-xl object-cover"
                      />

                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        className="absolute -right-3 -top-3 z-10 rounded-full bg-status-danger-text p-2 text-white shadow-md transition hover:bg-status-danger-text/90"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="mb-4 rounded-2xl bg-surface-cream p-4 text-brand-primary">
                        <ImagePlus size={30} />
                      </div>
                      <p className="font-semibold text-text-main">
                        Click to browse PC files & upload image
                      </p>
                      <p className="mt-2 text-xs text-brand-muted">
                        PNG, JPG or WEBP (Optional)
                      </p>
                      <UploadCloud
                        size={22}
                        className="mt-4 text-brand-muted"
                      />
                    </>
                  )}

                  {/* Hidden File Input */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
              </section>
            </div>

            {/* Right Sidebar */}
            <div className="space-y-6">
              {/* Availability */}
              <section className="rounded-2xl border border-border-soft bg-surface-white p-5 shadow-sm">
                <h2 className="mb-5 text-lg font-bold text-text-main">
                  Availability
                </h2>

                <label className={labelClass}>Item Status</label>
                <select
                  name="availability"
                  value={formData.availability}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="Available">Available</option>
                  <option value="Unavailable">Unavailable</option>
                </select>

                <div className="my-5 border-t border-border-soft" />

                <label className={labelClass}>Preparation Time</label>
                <div className="relative">
                  <Clock
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-muted"
                  />
                  <input
                    type="number"
                    min="1"
                    name="preparationTime"
                    value={formData.preparationTime}
                    onChange={handleChange}
                    placeholder="e.g. 15"
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </section>

              {/* Featured Item */}
              <section className="rounded-2xl border border-border-soft bg-surface-white p-5 shadow-sm">
                <div className="flex items-start gap-3">
                  <div className="rounded-xl bg-surface-cream p-3 text-accent-hover">
                    <Star size={21} />
                  </div>

                  <div className="flex-1">
                    <h2 className="font-bold text-text-main">
                      Featured Item
                    </h2>
                    <p className="mt-1 text-xs leading-5 text-brand-muted">
                      Highlight this item as a special recommendation.
                    </p>
                  </div>
                </div>

                <label className="mt-5 flex cursor-pointer items-center justify-between rounded-xl bg-surface-warm p-3">
                  <span className="text-sm font-medium text-brand-primary">
                    Show as featured
                  </span>
                  <input
                    type="checkbox"
                    name="featured"
                    checked={formData.featured}
                    onChange={handleChange}
                    className="h-5 w-5 accent-brand-primary"
                  />
                </label>
              </section>

              {/* Preview Card */}
              <section className="overflow-hidden rounded-2xl border border-border-soft bg-surface-white shadow-sm">
                <div className="border-b border-border-soft p-5">
                  <h2 className="font-bold text-text-main">Live Preview</h2>
                </div>

                <div className="p-4">
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="h-40 w-full rounded-xl object-cover"
                    />
                  ) : (
                    <div className="flex h-40 items-center justify-center rounded-xl bg-surface-cream text-brand-muted">
                      <ImagePlus size={35} />
                    </div>
                  )}

                  <div className="mt-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-bold text-text-main">
                        {formData.name || "Your Food Name"}
                      </h3>
                      {formData.featured && (
                        <Star
                          size={17}
                          className="shrink-0 fill-accent-gold text-accent-hover"
                        />
                      )}
                    </div>

                    <p className="mt-2 line-clamp-2 text-xs leading-5 text-brand-muted">
                      {formData.description || "Your food description will appear here."}
                    </p>

                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-lg font-bold text-brand-primary">
                        ৳{formData.discountPrice || formData.price || "0"}
                      </span>
                    </div>
                  </div>
                </div>
              </section>

              {/* Submit Button */}
              <div className="space-y-3">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-primary px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-brand-primary/10 transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-70"
                >
                  <Save size={18} />
                  {isSubmitting ? "Saving..." : "Save Menu Item"}
                </button>
              </div>
            </div>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
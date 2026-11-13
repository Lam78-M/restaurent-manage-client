"use client";

import { useState, useEffect } from "react";
import {
  Settings,
  Store,
  DollarSign,
  Bell,
  Clock,
  Save,
  CheckCircle2,
  Receipt,
  Sparkles,
} from "lucide-react";
import toast from "react-hot-toast";

interface RestaurantSettings {
  restaurantName: string;
  address: string;
  phone: string;
  email: string;
  vatRate: number;
  serviceChargeRate: number;
  currency: string;
  defaultPrepTime: number;
  audioAlerts: boolean;
}

const DEFAULT_SETTINGS: RestaurantSettings = {
  restaurantName: "SAVOR Restaurant & Cafe",
  address: "House 14, Road 7, Banani, Dhaka, Bangladesh",
  phone: "+880 1700-000000",
  email: "hello@savor.restaurant",
  vatRate: 5,
  serviceChargeRate: 0,
  currency: "৳",
  defaultPrepTime: 15,
  audioAlerts: true,
};

export default function RestaurantSettingsPage() {
  const [settings, setSettings] = useState<RestaurantSettings>(DEFAULT_SETTINGS);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("savor_restaurant_settings");
    if (saved) {
      try {
        setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(saved) });
      } catch {
        // use default
      }
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setSettings((prev) => ({
      ...prev,
      [name]:
        type === "checkbox"
          ? (e.target as HTMLInputElement).checked
          : type === "number"
          ? parseFloat(value) || 0
          : value,
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem("savor_restaurant_settings", JSON.stringify(settings));
    setIsSaved(true);
    toast.success("Restaurant settings updated successfully!");
    setTimeout(() => setIsSaved(false), 3000);
  };

  const inputClass =
    "w-full rounded-xl border border-border-soft bg-surface-white px-3.5 py-2.5 text-xs text-text-main outline-none focus:border-accent-gold transition";

  return (
    <div className="min-h-screen bg-surface-warm p-4 md:p-8 text-text-main">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-primary text-accent-gold">
              <Settings size={26} />
            </div>
            <div>
              <h1 className="text-2xl font-black text-brand-primary md:text-3xl">
                Restaurant & System Settings ⚙️
              </h1>
              <p className="mt-0.5 text-xs text-brand-muted">
                Configure restaurant branding, invoice headers, tax percentages, and audio notifications.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          {/* Section 1: Branding & Business Information */}
          <div className="rounded-3xl border border-border-soft bg-surface-white p-6 shadow-xs">
            <div className="mb-4 flex items-center gap-2 border-b border-border-soft pb-3">
              <Store size={18} className="text-accent-gold" />
              <h2 className="text-base font-black text-brand-primary">Restaurant Branding & Details</h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-brand-muted">Restaurant Name</label>
                <input
                  type="text"
                  name="restaurantName"
                  value={settings.restaurantName}
                  onChange={handleChange}
                  required
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-brand-muted">Full Address (Printed on Invoices)</label>
                <input
                  type="text"
                  name="address"
                  value={settings.address}
                  onChange={handleChange}
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-brand-muted">Hotline / Phone</label>
                <input
                  type="text"
                  name="phone"
                  value={settings.phone}
                  onChange={handleChange}
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-brand-muted">Support Email</label>
                <input
                  type="email"
                  name="email"
                  value={settings.email}
                  onChange={handleChange}
                  required
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {/* Section 2: Billing & Tax Configuration */}
          <div className="rounded-3xl border border-border-soft bg-surface-white p-6 shadow-xs">
            <div className="mb-4 flex items-center gap-2 border-b border-border-soft pb-3">
              <Receipt size={18} className="text-accent-gold" />
              <h2 className="text-base font-black text-brand-primary">Taxes, VAT & Currency</h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-brand-muted">VAT / Tax Rate (%)</label>
                <input
                  type="number"
                  min="0"
                  max="50"
                  step="0.5"
                  name="vatRate"
                  value={settings.vatRate}
                  onChange={handleChange}
                  required
                  className={inputClass}
                />
                <p className="mt-1 text-[10px] text-brand-muted">Calculated on customer invoices (Default: 5%).</p>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-brand-muted">Service Charge (%)</label>
                <input
                  type="number"
                  min="0"
                  max="30"
                  step="0.5"
                  name="serviceChargeRate"
                  value={settings.serviceChargeRate}
                  onChange={handleChange}
                  className={inputClass}
                />
                <p className="mt-1 text-[10px] text-brand-muted">Optional service charge addition.</p>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-brand-muted">Currency Symbol</label>
                <select
                  name="currency"
                  value={settings.currency}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="৳">৳ (BDT)</option>
                  <option value="$">$ (USD)</option>
                  <option value="€">€ (EUR)</option>
                  <option value="£">£ (GBP)</option>
                </select>
                <p className="mt-1 text-[10px] text-brand-muted">Displayed on all prices & bills.</p>
              </div>
            </div>
          </div>

          {/* Section 3: Kitchen & Notification Preferences */}
          <div className="rounded-3xl border border-border-soft bg-surface-white p-6 shadow-xs">
            <div className="mb-4 flex items-center gap-2 border-b border-border-soft pb-3">
              <Bell size={18} className="text-accent-gold" />
              <h2 className="text-base font-black text-brand-primary">Kitchen & Sound Alerts</h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-brand-muted">Standard Preparation Notice (Minutes)</label>
                <input
                  type="number"
                  min="5"
                  max="120"
                  name="defaultPrepTime"
                  value={settings.defaultPrepTime}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div className="flex items-center justify-between rounded-xl border border-border-soft bg-surface-warm p-3 sm:mt-5">
                <div>
                  <p className="text-xs font-bold text-brand-primary">Audio Chime on Incoming Orders</p>
                  <p className="text-[10px] text-brand-muted">Plays pleasant chime when customer orders arrive.</p>
                </div>
                <input
                  type="checkbox"
                  name="audioAlerts"
                  checked={settings.audioAlerts}
                  onChange={handleChange}
                  className="h-5 w-5 accent-brand-primary cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Save Button */}
          <div className="flex justify-end gap-3">
            <button
              type="submit"
              className="flex items-center gap-2 rounded-2xl bg-brand-primary px-6 py-3.5 text-xs font-bold text-white shadow-lg shadow-brand-primary/10 hover:bg-accent-hover transition"
            >
              {isSaved ? <CheckCircle2 size={16} /> : <Save size={16} />}
              {isSaved ? "Saved!" : "Save Configuration"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}


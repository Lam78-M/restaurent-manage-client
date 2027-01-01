"use client";

import { useState, useEffect } from "react";
import { Settings, Store, Receipt, Palette, Save, CheckCircle2 } from "lucide-react";
import toast from "react-hot-toast";
import { getManagerTenantApi } from "@/lib/api-config";
import { useRestaurant } from "@/lib/restaurant-context";

export default function TenantSettingsPage() {
  const { slug, restaurant } = useRestaurant();
  const api = getManagerTenantApi(slug);

  const [form, setForm] = useState({
    restaurantName: restaurant.name,
    tagline: restaurant.tagline,
    address: restaurant.contact?.address || "",
    phone: restaurant.contact?.phone || "",
    email: restaurant.contact?.email || "",
    currency: restaurant.settings?.currency || "৳",
    vatRate: restaurant.settings?.vatRate ?? 5,
    serviceChargeRate: restaurant.settings?.serviceChargeRate ?? 0,
    defaultPrepTime: restaurant.settings?.defaultPrepTime ?? 15,
    audioAlerts: true,
    primary: restaurant.theme?.primary || "#17251e",
    accent: restaurant.theme?.accent || "#d6ae75",
    accentHover: restaurant.theme?.accentHover || "#bd8d51",
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(api.SETTINGS, { cache: "no-store" })
      .then((r) => r.json())
      .then((res) => {
        if (!active || !res.success || !res.data) return;
        const { restaurant: r, settings: s } = res.data;
        setForm({
          restaurantName: s?.restaurantName || r?.name || "",
          tagline: r?.tagline || "",
          address: s?.address || r?.contact?.address || "",
          phone: s?.phone || r?.contact?.phone || "",
          email: s?.email || r?.contact?.email || "",
          currency: s?.currency || "৳",
          vatRate: s?.vatRate ?? 5,
          serviceChargeRate: s?.serviceChargeRate ?? 0,
          defaultPrepTime: s?.defaultPrepTime ?? 15,
          audioAlerts: s?.audioAlerts ?? true,
          primary: r?.theme?.primary || "#17251e",
          accent: r?.theme?.accent || "#d6ae75",
          accentHover: r?.theme?.accentHover || "#bd8d51",
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [api.SETTINGS]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(api.SETTINGS, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurantName: form.restaurantName,
          tagline: form.tagline,
          address: form.address,
          phone: form.phone,
          email: form.email,
          currency: form.currency,
          vatRate: Number(form.vatRate),
          serviceChargeRate: Number(form.serviceChargeRate),
          defaultPrepTime: Number(form.defaultPrepTime),
          audioAlerts: form.audioAlerts,
          theme: {
            primary: form.primary,
            accent: form.accent,
            accentHover: form.accentHover,
          },
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        window.localStorage.setItem(`manager_sound_enabled:${slug}`, String(form.audioAlerts));
        setSaved(true);
        toast.success("Settings saved to MongoDB!");
        setTimeout(() => setSaved(false), 3000);
      } else {
        toast.error(data.message || "Failed to save settings.");
      }
    } catch {
      toast.error("Network error while saving settings.");
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-border-soft bg-surface-white px-3.5 py-2.5 text-xs outline-none focus:border-accent-gold";

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-primary text-accent-gold">
          <Settings size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-black text-brand-primary">Settings & Branding</h1>
          <p className="text-xs text-brand-muted">
            Persisted in MongoDB (no longer localStorage) for /{slug}.
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="rounded-3xl border border-border-soft bg-surface-white p-6 space-y-4">
          <h2 className="flex items-center gap-2 border-b border-border-soft pb-3 text-base font-black text-brand-primary">
            <Store size={18} className="text-accent-gold" /> Business Information
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-brand-muted">Restaurant Name</label>
              <input
                value={form.restaurantName}
                onChange={(e) => setForm({ ...form, restaurantName: e.target.value })}
                className={inputClass}
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-brand-muted">Tagline</label>
              <input
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-brand-muted">Address (Invoices & Footer)</label>
              <input
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-brand-muted">Phone</label>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-brand-muted">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-border-soft bg-surface-white p-6 space-y-4">
          <h2 className="flex items-center gap-2 border-b border-border-soft pb-3 text-base font-black text-brand-primary">
            <Receipt size={18} className="text-accent-gold" /> Tax, Currency & Operations
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-brand-muted">VAT Rate (%)</label>
              <input
                type="number"
                step="0.5"
                min="0"
                max="50"
                value={form.vatRate}
                onChange={(e) => setForm({ ...form, vatRate: parseFloat(e.target.value) || 0 })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-brand-muted">Service Charge (%)</label>
              <input
                type="number"
                step="0.5"
                min="0"
                max="30"
                value={form.serviceChargeRate}
                onChange={(e) =>
                  setForm({ ...form, serviceChargeRate: parseFloat(e.target.value) || 0 })
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-brand-muted">Currency</label>
              <select
                value={form.currency}
                onChange={(e) => setForm({ ...form, currency: e.target.value })}
                className={inputClass}
              >
                <option value="৳">৳ (BDT)</option>
                <option value="$">$ (USD)</option>
                <option value="€">€ (EUR)</option>
                <option value="£">£ (GBP)</option>
              </select>
            </div>
            <div className="sm:col-span-3">
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-border-soft bg-surface-warm p-3.5">
                <div>
                  <p className="text-xs font-bold text-brand-primary">
                    Audio Chime on New Orders & Bill Requests
                  </p>
                  <p className="text-[11px] text-brand-muted">
                    Plays a sound alert whenever a customer places an order or asks for the bill.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={form.audioAlerts}
                  onChange={(e) => setForm({ ...form, audioAlerts: e.target.checked })}
                  className="h-5 w-5 accent-brand-primary cursor-pointer"
                />
              </label>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-border-soft bg-surface-white p-6 space-y-4">
          <h2 className="flex items-center gap-2 border-b border-border-soft pb-3 text-base font-black text-brand-primary">
            <Palette size={18} className="text-accent-gold" /> Brand Colors
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {(
              [
                ["primary", "Primary Color"],
                ["accent", "Accent Color"],
                ["accentHover", "Accent Hover"],
              ] as const
            ).map(([key, label]) => (
              <div key={key}>
                <label className="mb-1 block text-xs font-semibold text-brand-muted">{label}</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={form[key]}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                    className="h-10 w-12 cursor-pointer rounded-lg border border-border-soft"
                  />
                  <input
                    type="text"
                    value={form[key]}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="flex cursor-pointer items-center gap-2 rounded-2xl bg-brand-primary px-6 py-3.5 text-xs font-bold text-white shadow-lg hover:bg-accent-hover disabled:opacity-60"
          >
            {saved ? <CheckCircle2 size={16} /> : <Save size={16} />}
            {saving ? "Saving..." : saved ? "Saved!" : "Save Settings"}
          </button>
        </div>
      </form>
    </div>
  );
}

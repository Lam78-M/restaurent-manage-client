"use client";

import { useEffect, useState, useCallback } from "react";
import QRCode from "react-qr-code";
import { QrCode, Printer, ExternalLink, Plus, Layers, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import { getManagerTenantApi } from "@/lib/api-config";
import { useRestaurant } from "@/lib/restaurant-context";

export default function TenantQRCodesPage() {
  const { slug, restaurant } = useRestaurant();
  const api = getManagerTenantApi(slug);

  const [tables, setTables] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [customTableNo, setCustomTableNo] = useState("");
  const [baseUrl, setBaseUrl] = useState(() =>
    typeof window !== "undefined" ? window.location.origin : "http://localhost:3000"
  );

  const fetchTables = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(api.TABLES, { cache: "no-store" });
      const data = await res.json();
      if (res.ok && data.success && Array.isArray(data.data)) {
        setTables(data.data.map((t: any) => t.tableNo));
      }
    } finally {
      setLoading(false);
    }
  }, [api.TABLES]);

  useEffect(() => {
    const t = window.setTimeout(() => void fetchTables(), 0);
    return () => window.clearTimeout(t);
  }, [fetchTables]);

  const handleBulkAdd5 = async () => {
    setIsAdding(true);
    try {
      const res = await fetch(api.BULK_ADD_TABLES, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ count: 5 }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(data.message);
        await fetchTables();
      } else toast.error(data.message || "Failed to add tables.");
    } finally {
      setIsAdding(false);
    }
  };

  const handleAddCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTableNo.trim()) return;
    setIsAdding(true);
    try {
      const res = await fetch(api.TABLES, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tableNo: customTableNo.trim(), capacity: 4 }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(data.message);
        setCustomTableNo("");
        await fetchTables();
      } else toast.error(data.message || "Failed to add table.");
    } finally {
      setIsAdding(false);
    }
  };

  // Unique guest sessions generated per phone scan (no static demoGuest collision!)
  const getTableUrl = (t: string) =>
    slug === "savor" ? `${baseUrl}/savor?table=${t}` : `${baseUrl}/${slug}?table=${t}`;

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-primary text-accent-gold">
            <QrCode size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-black text-brand-primary">
              {restaurant.shortName} Table QR Codes
            </h1>
            <p className="text-xs text-brand-muted">
              {tables.length} printable QR tent cards routed to /{slug}?table=XX
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleBulkAdd5}
            disabled={isAdding}
            className="flex items-center gap-1.5 rounded-xl border border-accent-gold/40 bg-surface-cream px-4 py-2 text-xs font-bold text-brand-primary"
          >
            <Layers size={15} /> + Add 5 Tables
          </button>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2 text-xs font-bold text-white"
          >
            <Printer size={15} /> Print Cards
          </button>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2 print:hidden">
        <div className="rounded-2xl border border-border-soft bg-surface-white p-4">
          <label className="mb-1 block text-xs font-semibold text-brand-muted">Target Domain</label>
          <input
            type="text"
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
            className="w-full rounded-xl border border-border-soft bg-surface-warm px-3.5 py-2 text-xs outline-none"
          />
        </div>
        <form onSubmit={handleAddCustom} className="rounded-2xl border border-border-soft bg-surface-white p-4">
          <label className="mb-1 block text-xs font-semibold text-brand-muted">Add Specific Table</label>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="e.g. 15 or VIP-1"
              value={customTableNo}
              onChange={(e) => setCustomTableNo(e.target.value)}
              className="flex-1 rounded-xl border border-border-soft bg-surface-warm px-3.5 py-2 text-xs outline-none"
            />
            <button
              type="submit"
              disabled={isAdding || !customTableNo.trim()}
              className="flex items-center gap-1 rounded-xl bg-brand-primary px-4 py-2 text-xs font-bold text-white"
            >
              <Plus size={14} /> Add
            </button>
          </div>
        </form>
      </div>

      {loading ? (
        <div className="py-20 text-center text-sm text-brand-muted">
          <RefreshCw size={22} className="mx-auto mb-2 animate-spin" /> Loading QR codes...
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {tables.map((tableNo) => {
            const url = getTableUrl(tableNo);
            return (
              <div
                key={tableNo}
                className="flex flex-col justify-between rounded-3xl border-2 border-border-soft bg-surface-white p-6 text-center shadow-sm print:break-inside-avoid"
              >
                <div>
                  <span className="inline-block rounded-full bg-surface-cream px-3 py-1 text-[10px] font-black uppercase tracking-wider text-brand-primary">
                    {restaurant.shortName} DIGITAL MENU
                  </span>
                  <h3 className="mt-3 text-xl font-black text-brand-primary">Table {tableNo}</h3>
                  <div className="mx-auto my-4 flex h-44 w-44 items-center justify-center rounded-2xl border-2 border-dashed border-accent-gold/40 bg-surface-warm p-3">
                    <QRCode value={url} size={150} level="H" style={{ width: "100%", height: "auto" }} />
                  </div>
                  <p className="truncate font-mono text-[10px] text-brand-muted">{url}</p>
                </div>
                <a
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 flex items-center justify-center gap-1.5 rounded-xl border border-border-soft bg-surface-cream py-2 text-xs font-bold text-brand-primary print:hidden"
                >
                  <ExternalLink size={13} /> Test Scan
                </a>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

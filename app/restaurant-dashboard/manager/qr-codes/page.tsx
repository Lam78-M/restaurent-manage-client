"use client";

import { useEffect, useState, useCallback } from "react";
import QRCode from "react-qr-code";
import {
  QrCode,
  Printer,
  ExternalLink,
  Plus,
  Sparkles,
  Layers,
  RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";
import { API_ROUTES } from "@/lib/api-config";

export default function TableQRCodesPage() {
  const [tables, setTables] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [customTableNo, setCustomTableNo] = useState("");
  const [baseUrl, setBaseUrl] = useState<string>(() => {
    if (typeof window !== "undefined") {
      return window.location.origin;
    }
    return "http://localhost:3000";
  });

  const fetchTables = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(API_ROUTES.TABLES);
      const data = await res.json();
      if (res.ok && data.success && Array.isArray(data.data)) {
        const numbers = data.data.map((t: any) => t.tableNo);
        setTables(numbers);
      } else {
        // Fallback default
        setTables(Array.from({ length: 10 }, (_, i) => (i + 1).toString().padStart(2, "0")));
      }
    } catch {
      setTables(Array.from({ length: 10 }, (_, i) => (i + 1).toString().padStart(2, "0")));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchTables();
  }, [fetchTables]);

  // Bulk add 5 more tables
  const handleBulkAdd5 = async () => {
    try {
      setIsAdding(true);
      const res = await fetch(API_ROUTES.BULK_ADD_TABLES, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ count: 5 }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(data.message || "5 new tables added successfully!");
        await fetchTables();
      } else {
        toast.error(data.message || "Failed to add more tables.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error communicating with server.");
    } finally {
      setIsAdding(false);
    }
  };

  // Add individual custom table
  const handleAddCustomTable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTableNo.trim()) return;

    try {
      setIsAdding(true);
      const res = await fetch(API_ROUTES.TABLES, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tableNo: customTableNo.trim(), capacity: 4 }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(data.message || `Table ${customTableNo} added!`);
        setCustomTableNo("");
        await fetchTables();
      } else {
        toast.error(data.message || "Failed to add table.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error communicating with server.");
    } finally {
      setIsAdding(false);
    }
  };

  const getTableUrl = (t: string) => {
    return `${baseUrl}/?table=${t}&demoGuest=Guest-T${t}`;
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-surface-warm p-4 md:p-8 text-text-main">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-primary text-accent-gold">
              <QrCode size={26} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black text-brand-primary md:text-3xl">
                  Table QR Codes & Tent Cards 📱
                </h1>
                <span className="rounded-full bg-surface-cream px-3 py-0.5 text-xs font-bold text-brand-primary">
                  {tables.length} Active Tables
                </span>
              </div>
              <p className="mt-0.5 text-xs text-brand-muted">
                Printable QR codes with automated table binding & guest session creation.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleBulkAdd5}
              disabled={isAdding}
              className="flex items-center gap-1.5 rounded-xl border border-accent-gold/40 bg-surface-cream px-4 py-2.5 text-xs font-bold text-brand-primary shadow-xs hover:bg-border-soft transition disabled:opacity-60"
            >
              <Layers size={15} />
              {isAdding ? "Adding..." : "+ Add 5 More Tables"}
            </button>

            <button
              onClick={handlePrint}
              className="flex items-center gap-2 rounded-xl bg-brand-primary px-4 py-2.5 text-xs font-bold text-white shadow-md hover:bg-accent-hover transition"
            >
              <Printer size={16} /> Print All QR Cards
            </button>
          </div>
        </div>

        {/* Configuration & Custom Table Bar */}
        <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Domain Settings */}
          <div className="rounded-2xl border border-border-soft bg-surface-white p-4 shadow-xs">
            <label className="mb-1 block text-xs font-semibold text-brand-muted">
              QR Target Domain / Origin URL:
            </label>
            <input
              type="text"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              className="w-full rounded-xl border border-border-soft bg-surface-warm px-3.5 py-2 text-xs outline-none focus:border-accent-gold"
            />
            <p className="mt-1 text-[11px] text-brand-muted">
              Guests scanning the QR will be routed to this URL with their assigned table number.
            </p>
          </div>

          {/* Add Specific Table Form */}
          <div className="rounded-2xl border border-border-soft bg-surface-white p-4 shadow-xs">
            <label className="mb-1 block text-xs font-semibold text-brand-muted">
              Add Specific Table (e.g. 11, 12, or VIP-1):
            </label>
            <form onSubmit={handleAddCustomTable} className="flex gap-2">
              <input
                type="text"
                placeholder="Table No (e.g. 11)"
                value={customTableNo}
                onChange={(e) => setCustomTableNo(e.target.value)}
                className="flex-1 rounded-xl border border-border-soft bg-surface-warm px-3.5 py-2 text-xs outline-none focus:border-accent-gold"
              />
              <button
                type="submit"
                disabled={isAdding || !customTableNo.trim()}
                className="flex items-center gap-1 rounded-xl bg-brand-primary px-4 py-2 text-xs font-bold text-white hover:bg-accent-hover disabled:opacity-60 transition"
              >
                <Plus size={14} /> Add Table
              </button>
            </form>
            <p className="mt-1 text-[11px] text-brand-muted">
              Creates the dining table and generates its matching QR code instantly.
            </p>
          </div>
        </div>

        {/* QR Grid */}
        {loading ? (
          <div className="py-24 text-center text-sm font-medium text-brand-muted">
            <RefreshCw size={24} className="mx-auto mb-3 animate-spin text-brand-primary" />
            Loading tables and QR codes...
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {tables.map((tableNo) => {
              const scanUrl = getTableUrl(tableNo);

              return (
                <div
                  key={tableNo}
                  className="flex flex-col justify-between rounded-3xl border-2 border-border-soft bg-surface-white p-6 shadow-sm transition hover:shadow-md hover:border-accent-gold/40 print:break-inside-avoid print:border"
                >
                  <div className="text-center">
                    <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-surface-cream px-3 py-1 text-xs font-black text-brand-primary">
                      <Sparkles size={13} className="text-accent-gold" /> SAVOR DIGITAL MENU
                    </div>

                    <h3 className="text-xl font-black text-brand-primary">Table {tableNo}</h3>
                    <p className="text-[11px] text-brand-muted mb-4">
                      Scan with phone camera to view menu & order
                    </p>

                    {/* QR Code Container */}
                    <div className="mx-auto flex h-48 w-48 items-center justify-center rounded-2xl border-2 border-dashed border-accent-gold/40 bg-surface-warm p-3">
                      <QRCode
                        value={scanUrl}
                        size={160}
                        level="H"
                        style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                      />
                    </div>

                    <p className="mt-3 truncate text-[10px] font-mono text-brand-muted">
                      {scanUrl}
                    </p>
                  </div>

                  <div className="mt-5 border-t border-border-soft pt-4 print:hidden">
                    <a
                      href={scanUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-border-soft bg-surface-cream py-2 text-xs font-bold text-brand-primary hover:bg-border-soft transition"
                    >
                      <ExternalLink size={14} /> Simulate Table Scan
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

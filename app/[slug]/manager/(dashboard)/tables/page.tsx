"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Table2, RefreshCw, QrCode, Users } from "lucide-react";
import toast from "react-hot-toast";
import { getManagerTenantApi } from "@/lib/api-config";
import { useRestaurant } from "@/lib/restaurant-context";

export default function TenantTablesPage() {
  const { slug, currency } = useRestaurant();
  const api = getManagerTenantApi(slug);
  const [tables, setTables] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  const fetchTables = useCallback(async () => {
    try {
      const res = await fetch(api.TABLES, { cache: "no-store" });
      const data = await res.json();
      if (res.ok && data.success) setTables(data.data);
      else toast.error(data.message || "Could not load tables.");
    } catch {
      toast.error("Could not connect to server.");
    } finally {
      setLoading(false);
    }
  }, [api.TABLES]);

  useEffect(() => {
    const t = window.setTimeout(() => void fetchTables(), 0);
    return () => window.clearTimeout(t);
  }, [fetchTables]);

  const bulkAdd = async () => {
    setAdding(true);
    try {
      const res = await fetch(api.BULK_ADD_TABLES, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ count: 5 }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(data.message);
        void fetchTables();
      } else {
        toast.error(data.message || "Failed to add tables.");
      }
    } catch {
      toast.error("Network error while adding tables.");
    } finally {
      setAdding(false);
    }
  };

  const resetTable = async (tableNo: string) => {
    if (!confirm(`Reset Table ${tableNo} to Available? This clears its active session.`)) return;
    try {
      const res = await fetch(api.TABLE_STATUS(tableNo), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Available" }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(`Table ${tableNo} is now Available.`);
        void fetchTables();
      } else {
        toast.error(data.message || "Failed to reset table.");
      }
    } catch {
      toast.error("Network error while resetting table.");
    }
  };

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-primary text-accent-gold">
            <Table2 size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-black text-brand-primary">Table Management</h1>
            <p className="text-xs text-brand-muted">
              {tables.length} independent tables for /{slug}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={bulkAdd}
            disabled={adding}
            className="rounded-xl border border-accent-gold/40 bg-surface-cream px-4 py-2 text-xs font-bold text-brand-primary"
          >
            {adding ? "Adding..." : "+ Add 5 Tables"}
          </button>
          <button
            onClick={() => void fetchTables()}
            className="flex items-center gap-1 rounded-xl border border-border-soft bg-surface-white px-3.5 py-2 text-xs font-bold"
          >
            <RefreshCw size={14} /> Refresh
          </button>
          <Link
            href={`/${slug}/manager/qr-codes`}
            className="flex items-center gap-1 rounded-xl bg-brand-primary px-3.5 py-2 text-xs font-bold text-white"
          >
            <QrCode size={14} /> QR Codes
          </Link>
        </div>
      </div>

      {loading ? (
        <p className="py-16 text-center text-sm text-brand-muted">Loading tables...</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {tables.map((t) => {
            const avail = t.status === "Available";
            return (
              <div
                key={t._id}
                className={`rounded-3xl border-2 p-5 shadow-xs ${
                  avail ? "border-emerald-300 bg-surface-white" : "border-blue-300 bg-blue-50/40"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-lg font-black text-brand-primary">Table {t.tableNo}</span>
                  <span className="rounded-full bg-surface-cream px-2.5 py-0.5 text-[10px] font-bold">
                    {t.status}
                  </span>
                </div>
                <p className="mt-1 flex items-center gap-1 text-xs text-brand-muted">
                  <Users size={12} /> {t.capacity} seats
                </p>
                {!avail && (
                  <p className="mt-3 text-xs font-bold text-brand-primary">
                    {t.activeOrderCount || 0} active items • {currency}
                    {Number(t.totalActiveAmount || 0).toFixed(2)}
                  </p>
                )}
                <div className="mt-4 flex gap-2">
                  <Link
                    href={`/${slug}?table=${t.tableNo}`}
                    target="_blank"
                    className="flex-1 rounded-xl border border-border-soft bg-surface-white py-2 text-center text-xs font-bold text-brand-primary"
                  >
                    Open QR Menu
                  </Link>
                  {!avail && (
                    <button
                      onClick={() => resetTable(t.tableNo)}
                      className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700"
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

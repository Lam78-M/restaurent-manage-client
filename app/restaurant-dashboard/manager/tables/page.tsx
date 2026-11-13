"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Table2,
  Users,
  RefreshCw,
  QrCode,
  Receipt,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { API_ROUTES } from "@/lib/api-config";

interface RestaurantTable {
  _id: string;
  tableNo: string;
  capacity: number;
  status: "Available" | "Occupied" | "Cooking" | "Bill Requested" | "Payment Pending" | string;
  currentSessionId: string | null;
  currentGuestId: string | null;
  activeOrderCount?: number;
  totalActiveAmount?: number;
  lastUpdated?: string;
}

export default function TableManagementPage() {
  const [tables, setTables] = useState<RestaurantTable[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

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
        toast.success(data.message || "5 new tables added!");
        await fetchTables();
      } else {
        toast.error(data.message || "Failed to add tables.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error communicating with server.");
    } finally {
      setIsAdding(false);
    }
  };

  const fetchTables = useCallback(async (isSilent = false) => {
    try {
      if (!isSilent) setIsRefreshing(true);

      const res = await fetch(API_ROUTES.TABLES, { cache: "no-store" });
      const data = await res.json();

      if (res.ok && data.success && Array.isArray(data.data)) {
        setTables(data.data);
      }
    } catch (err) {
      console.error(err);
      if (!isSilent) toast.error("Could not load table data.");
    } finally {
      if (!isSilent) {
        setLoading(false);
        setIsRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    void fetchTables();
  }, [fetchTables]);

  // Polling every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      void fetchTables(true);
    }, 5000);
    return () => clearInterval(interval);
  }, [fetchTables]);

  // Manual Table Status Reset to Available
  const handleResetTable = async (tableNo: string) => {
    if (!confirm(`Are you sure you want to reset Table ${tableNo} to Available? This will clear its current active session.`)) {
      return;
    }

    try {
      const res = await fetch(API_ROUTES.TABLE_STATUS(tableNo), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Available" }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        toast.success(`Table ${tableNo} reset to Available.`);
        await fetchTables(true);
      } else {
        toast.error(data.message || "Failed to reset table.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error resetting table.");
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Available":
        return "border-emerald-300 bg-emerald-50/60 text-emerald-800";
      case "Occupied":
        return "border-blue-300 bg-blue-50/60 text-blue-800";
      case "Cooking":
        return "border-purple-300 bg-purple-50/60 text-purple-800";
      case "Bill Requested":
        return "border-amber-300 bg-amber-50/60 text-amber-800";
      case "Payment Pending":
        return "border-orange-300 bg-orange-50/60 text-orange-800";
      default:
        return "border-border-soft bg-surface-white text-brand-muted";
    }
  };

  const occupiedCount = tables.filter((t) => t.status !== "Available").length;
  const availableCount = tables.filter((t) => t.status === "Available").length;

  return (
    <div className="min-h-screen bg-surface-warm p-4 md:p-8 text-text-main">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-primary text-accent-gold">
              <Table2 size={26} />
            </div>
            <div>
              <h1 className="text-2xl font-black text-brand-primary md:text-3xl">
                Table & Session Management 🪑
              </h1>
              <p className="mt-0.5 text-xs text-brand-muted">
                Monitor dining tables, occupancy, live tabs, and dining session lifecycles.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleBulkAdd5}
              disabled={isAdding}
              className="flex items-center gap-1.5 rounded-xl border border-accent-gold/40 bg-surface-cream px-3.5 py-2 text-xs font-bold text-brand-primary shadow-xs hover:bg-border-soft transition disabled:opacity-60"
            >
              {isAdding ? "Adding..." : "+ Add 5 Tables"}
            </button>

            <button
              onClick={() => void fetchTables(false)}
              disabled={isRefreshing}
              className="flex items-center gap-1.5 rounded-xl border border-border-soft bg-surface-white px-3.5 py-2 text-xs font-bold text-brand-primary shadow-xs hover:bg-surface-cream"
            >
              <RefreshCw size={14} className={isRefreshing ? "animate-spin" : ""} />
              Refresh Tables
            </button>

            <Link
              href="/restaurant-dashboard/manager/qr-codes"
              className="flex items-center gap-1.5 rounded-xl bg-brand-primary px-3.5 py-2 text-xs font-bold text-white shadow-md hover:bg-accent-hover"
            >
              <QrCode size={15} /> QR Codes
            </Link>
          </div>
        </div>

        {/* Stats Pill Bar */}
        <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-2xl border border-border-soft bg-surface-white p-4 shadow-xs">
            <span className="text-[11px] font-bold uppercase text-brand-muted">Total Tables</span>
            <p className="mt-1 text-2xl font-black text-brand-primary">{tables.length}</p>
          </div>
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 shadow-xs">
            <span className="text-[11px] font-bold uppercase text-emerald-800">Available Tables</span>
            <p className="mt-1 text-2xl font-black text-emerald-700">{availableCount}</p>
          </div>
          <div className="rounded-2xl border border-blue-200 bg-blue-50/50 p-4 shadow-xs">
            <span className="text-[11px] font-bold uppercase text-blue-800">Occupied Tables</span>
            <p className="mt-1 text-2xl font-black text-blue-700">{occupiedCount}</p>
          </div>
          <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4 shadow-xs">
            <span className="text-[11px] font-bold uppercase text-amber-800">Waiting for Bill</span>
            <p className="mt-1 text-2xl font-black text-amber-700">
              {tables.filter((t) => t.status === "Bill Requested" || t.status === "Payment Pending").length}
            </p>
          </div>
        </div>

        {/* Table Cards Grid */}
        {loading ? (
          <div className="py-24 text-center text-sm font-medium text-brand-muted">
            <RefreshCw size={24} className="mx-auto mb-3 animate-spin text-brand-primary" />
            Loading dining tables...
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {tables.map((table) => {
              const isAvailable = table.status === "Available";

              return (
                <motion.div
                  key={table._id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex flex-col justify-between rounded-3xl border-2 p-5 shadow-xs transition hover:shadow-md ${
                    isAvailable
                      ? "border-emerald-300 bg-surface-white"
                      : table.status === "Cooking"
                      ? "border-purple-300 bg-purple-50/30"
                      : table.status === "Bill Requested" || table.status === "Payment Pending"
                      ? "border-amber-300 bg-amber-50/30"
                      : "border-blue-300 bg-blue-50/30"
                  }`}
                >
                  <div>
                    {/* Card Top */}
                    <div className="flex items-center justify-between border-b border-border-soft pb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-primary text-base font-black text-accent-gold">
                          {table.tableNo}
                        </span>
                        <div>
                          <h3 className="text-base font-black text-brand-primary">
                            Table {table.tableNo}
                          </h3>
                          <span className="flex items-center gap-1 text-[11px] text-brand-muted">
                            <Users size={12} /> {table.capacity} Seats
                          </span>
                        </div>
                      </div>

                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${getStatusColor(
                          table.status
                        )}`}
                      >
                        {table.status}
                      </span>
                    </div>

                    {/* Dining Session Info */}
                    <div className="mt-4 space-y-2 text-xs">
                      {isAvailable ? (
                        <div className="rounded-xl border border-dashed border-emerald-200 bg-emerald-50/40 p-3 text-center">
                          <CheckCircle2 size={18} className="mx-auto text-emerald-600 mb-1" />
                          <p className="font-bold text-emerald-900">Table Ready for Guests</p>
                          <p className="text-[10px] text-emerald-700">Scan QR to start new dining session.</p>
                        </div>
                      ) : (
                        <div className="space-y-1.5 rounded-xl bg-surface-white/80 p-3 border border-border-soft">
                          <div className="flex justify-between text-brand-muted">
                            <span>Active Orders:</span>
                            <strong className="text-text-main">{table.activeOrderCount || 0} items</strong>
                          </div>
                          <div className="flex justify-between text-brand-muted">
                            <span>Active Tab:</span>
                            <strong className="text-brand-primary">৳{(table.totalActiveAmount || 0).toFixed(2)}</strong>
                          </div>
                          <div className="flex justify-between text-brand-muted">
                            <span>Guest:</span>
                            <span className="font-mono text-[10px]">{table.currentGuestId || "Guest"}</span>
                          </div>
                          <p className="pt-1 text-[9px] font-mono text-brand-muted truncate">
                            Session: {table.currentSessionId}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="mt-5 border-t border-border-soft pt-3">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/?table=${table.tableNo}&demoGuest=Guest-T${table.tableNo}`}
                        target="_blank"
                        className="flex flex-1 items-center justify-center gap-1 rounded-xl border border-border-soft bg-surface-white py-2 text-xs font-bold text-brand-muted hover:bg-surface-cream"
                        title="Simulate scanning this table's QR"
                      >
                        <QrCode size={13} /> Test Menu
                      </Link>

                      {!isAvailable && (
                        <>
                          <Link
                            href={`/restaurant-dashboard/manager/billing?tableNo=${table.tableNo}`}
                            className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-brand-primary py-2 text-xs font-bold text-white hover:bg-accent-hover"
                          >
                            <Receipt size={13} /> Bill
                          </Link>

                          <button
                            onClick={() => handleResetTable(table.tableNo)}
                            className="rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                            title="Force Free Table"
                          >
                            Reset
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}


"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  DollarSign,
  ShoppingBag,
  Table2,
  Receipt,
  ChefHat,
  Plus,
  ArrowUpRight,
  RefreshCw,
  Utensils,
  Clock,
  Sparkles,
  QrCode,
  CheckCircle2,
} from "lucide-react";
import { motion } from "framer-motion";
import { API_ROUTES } from "@/lib/api-config";

interface DashboardStats {
  todayRevenue: number;
  activeOrdersCount: number;
  occupiedTablesCount: number;
  pendingBillsCount: number;
  recentOrders: Array<{
    _id: string;
    orderNumber?: string;
    tableNo?: string;
    guestId?: string;
    name: string;
    price: number;
    quantity: number;
    totalAmount: number;
    status: string;
    createdAt: string;
  }>;
}

export default function ManagerOverviewPage() {
  const [stats, setStats] = useState<DashboardStats>({
    todayRevenue: 0,
    activeOrdersCount: 0,
    occupiedTablesCount: 0,
    pendingBillsCount: 0,
    recentOrders: [],
  });
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchStats = useCallback(async (isSilent = false) => {
    try {
      if (!isSilent) setIsRefreshing(true);

      const res = await fetch(API_ROUTES.MANAGER_STATS, { cache: "no-store" });
      const data = await res.json();

      if (res.ok && data.success && data.data) {
        setStats(data.data);
      }
    } catch (err) {
      console.error("Error loading stats:", err);
    } finally {
      if (!isSilent) {
        setLoading(false);
        setIsRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    void fetchStats();
  }, [fetchStats]);

  // Polling every 6 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      void fetchStats(true);
    }, 6000);
    return () => clearInterval(interval);
  }, [fetchStats]);

  return (
    <div className="min-h-screen bg-surface-warm p-4 md:p-8 text-text-main">
      <div className="mx-auto max-w-7xl">
        {/* Welcome Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-brand-primary md:text-3xl">
                Restaurant Command Center 🚀
              </h1>
              <span className="rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-bold text-emerald-800">
                Live Service
              </span>
            </div>
            <p className="mt-1 text-xs text-brand-muted">
              Real-time snapshot of dining room operations, active kitchen queue, and daily revenue.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => void fetchStats(false)}
              disabled={isRefreshing}
              className="flex items-center gap-1.5 rounded-xl border border-border-soft bg-surface-white px-3.5 py-2 text-xs font-bold text-brand-primary shadow-xs hover:bg-surface-cream"
            >
              <RefreshCw size={14} className={isRefreshing ? "animate-spin" : ""} />
              {isRefreshing ? "Syncing..." : "Sync Live"}
            </button>

            <Link
              href="/restaurant-dashboard/manager/add-new-items"
              className="flex items-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2 text-xs font-bold text-white shadow-md hover:bg-accent-hover"
            >
              <Plus size={15} /> Add Menu Item
            </Link>
          </div>
        </div>

        {/* 4 Metric KPI Cards */}
        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {/* Card 1: Today Revenue */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col justify-between rounded-3xl border border-border-soft bg-surface-white p-6 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-muted">
                Today&apos;s Revenue
              </span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <DollarSign size={20} />
              </div>
            </div>
            <div className="mt-4">
              <p className="text-3xl font-black text-brand-primary">
                ৳{stats.todayRevenue.toFixed(2)}
              </p>
              <p className="mt-1 text-xs text-emerald-700 font-semibold">
                Settled & verified payments
              </p>
            </div>
          </motion.div>

          {/* Card 2: Active Orders */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="flex flex-col justify-between rounded-3xl border border-border-soft bg-surface-white p-6 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-muted">
                Active Orders
              </span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                <ShoppingBag size={20} />
              </div>
            </div>
            <div className="mt-4">
              <p className="text-3xl font-black text-brand-primary">
                {stats.activeOrdersCount}
              </p>
              <Link
                href="/restaurant-dashboard/manager/orders"
                className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-accent-hover hover:underline"
              >
                View Pipeline <ArrowUpRight size={13} />
              </Link>
            </div>
          </motion.div>

          {/* Card 3: Tables Occupied */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex flex-col justify-between rounded-3xl border border-border-soft bg-surface-white p-6 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-muted">
                Tables Occupied
              </span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
                <Table2 size={20} />
              </div>
            </div>
            <div className="mt-4">
              <p className="text-3xl font-black text-brand-primary">
                {stats.occupiedTablesCount} <span className="text-sm text-brand-muted font-normal">/ 10</span>
              </p>
              <Link
                href="/restaurant-dashboard/manager/tables"
                className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-accent-hover hover:underline"
              >
                Table Grid <ArrowUpRight size={13} />
              </Link>
            </div>
          </motion.div>

          {/* Card 4: Pending Bills */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="flex flex-col justify-between rounded-3xl border border-border-soft bg-surface-white p-6 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-muted">
                Bill Requests
              </span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                <Receipt size={20} />
              </div>
            </div>
            <div className="mt-4">
              <p className="text-3xl font-black text-brand-primary">
                {stats.pendingBillsCount}
              </p>
              <Link
                href="/restaurant-dashboard/manager/billing"
                className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-accent-hover hover:underline"
              >
                Process Invoices <ArrowUpRight size={13} />
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Quick Action Hub */}
        <div className="mb-8 rounded-3xl border border-border-soft bg-surface-white p-6 shadow-xs">
          <h2 className="text-sm font-bold uppercase tracking-wider text-brand-muted mb-4">
            Quick Navigation Hub
          </h2>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Link
              href="/restaurant-dashboard/manager/kitchen"
              className="flex items-center gap-3 rounded-2xl border border-border-soft bg-surface-warm p-4 hover:border-accent-gold transition"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-primary text-accent-gold">
                <ChefHat size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-brand-primary">Kitchen Display</p>
                <p className="text-[10px] text-brand-muted">Prep queue</p>
              </div>
            </Link>

            <Link
              href="/restaurant-dashboard/manager/billing"
              className="flex items-center gap-3 rounded-2xl border border-border-soft bg-surface-warm p-4 hover:border-accent-gold transition"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-gold text-brand-primary">
                <Receipt size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-brand-primary">Billing & Bills</p>
                <p className="text-[10px] text-brand-muted">Invoice generator</p>
              </div>
            </Link>

            <Link
              href="/restaurant-dashboard/manager/tables"
              className="flex items-center gap-3 rounded-2xl border border-border-soft bg-surface-warm p-4 hover:border-accent-gold transition"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-dark text-white">
                <Table2 size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-brand-primary">Dining Tables</p>
                <p className="text-[10px] text-brand-muted">Table occupancy</p>
              </div>
            </Link>

            <Link
              href="/restaurant-dashboard/manager/qr-codes"
              className="flex items-center gap-3 rounded-2xl border border-border-soft bg-surface-warm p-4 hover:border-accent-gold transition"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-primary text-white">
                <QrCode size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-brand-primary">Table QRs</p>
                <p className="text-[10px] text-brand-muted">Printable cards</p>
              </div>
            </Link>
          </div>
        </div>

        {/* Live Recent Orders Feed */}
        <div className="rounded-3xl border border-border-soft bg-surface-white p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-black text-brand-primary">
                Recent Incoming Orders
              </h2>
              <p className="text-xs text-brand-muted">
                Latest customer selections from dining tables.
              </p>
            </div>

            <Link
              href="/restaurant-dashboard/manager/orders"
              className="flex items-center gap-1 text-xs font-bold text-accent-hover hover:underline"
            >
              All Orders <ArrowUpRight size={14} />
            </Link>
          </div>

          {loading ? (
            <div className="py-12 text-center text-xs text-brand-muted">Loading live feed...</div>
          ) : stats.recentOrders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border-soft py-10 text-center text-xs text-brand-muted">
              No recent orders yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border-soft bg-surface-cream text-brand-muted font-bold">
                  <tr>
                    <th className="p-3">Order #</th>
                    <th className="p-3">Table</th>
                    <th className="p-3">Food Item</th>
                    <th className="p-3 text-center">Qty</th>
                    <th className="p-3 text-right">Amount</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-soft">
                  {stats.recentOrders.map((ord) => (
                    <tr key={ord._id} className="hover:bg-surface-warm/60 transition">
                      <td className="p-3 font-mono font-bold text-brand-primary">
                        {ord.orderNumber || `#${ord._id.slice(-5).toUpperCase()}`}
                      </td>
                      <td className="p-3 font-bold">Table {ord.tableNo || "01"}</td>
                      <td className="p-3 font-bold text-text-main">{ord.name}</td>
                      <td className="p-3 text-center">{ord.quantity}</td>
                      <td className="p-3 text-right font-black text-brand-primary">
                        ৳{ord.totalAmount.toFixed(2)}
                      </td>
                      <td className="p-3">
                        <span className="rounded-full bg-surface-cream px-2 py-0.5 text-[10px] font-bold text-brand-primary">
                          {ord.status}
                        </span>
                      </td>
                      <td className="p-3 text-brand-muted">
                        {new Date(ord.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

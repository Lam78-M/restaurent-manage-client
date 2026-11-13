"use client";

import { useEffect, useState, useCallback } from "react";
import {
  CheckCircle2,
  Calendar,
  Search,
  Filter,
  DollarSign,
  Receipt,
  Utensils,
  RefreshCw,
  Clock,
  Printer,
} from "lucide-react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { API_ROUTES } from "@/lib/api-config";

interface CompletedOrder {
  _id: string;
  orderNumber?: string;
  tableNo: string;
  guestId: string;
  sessionId: string;
  name: string;
  price: number;
  quantity: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
  updatedAt: string;
}

export default function CompletedOrdersPage() {
  const [orders, setOrders] = useState<CompletedOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Filters
  const [dateFilter, setDateFilter] = useState<"all" | "today" | "previous">("all");
  const [tableFilter, setTableFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const fetchCompletedOrders = useCallback(async (isSilent = false) => {
    try {
      if (!isSilent) setIsRefreshing(true);

      const params = new URLSearchParams();
      if (dateFilter !== "all") params.append("dateFilter", dateFilter);
      if (tableFilter !== "All") params.append("tableNo", tableFilter);
      if (searchQuery) params.append("search", searchQuery);

      const res = await fetch(`${API_ROUTES.COMPLETED_ORDERS}?${params.toString()}`, {
        cache: "no-store",
      });
      const data = await res.json();

      if (res.ok && data.success && Array.isArray(data.data)) {
        setOrders(data.data);
      }
    } catch (err) {
      console.error(err);
      if (!isSilent) toast.error("Could not load completed orders.");
    } finally {
      if (!isSilent) {
        setLoading(false);
        setIsRefreshing(false);
      }
    }
  }, [dateFilter, tableFilter, searchQuery]);

  useEffect(() => {
    void fetchCompletedOrders();
  }, [fetchCompletedOrders]);

  const totalSettledRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <div className="min-h-screen bg-surface-warm p-4 md:p-8 text-text-main">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-primary text-accent-gold">
              <CheckCircle2 size={26} />
            </div>
            <div>
              <h1 className="text-2xl font-black text-brand-primary md:text-3xl">
                Completed Orders Archive 📜
              </h1>
              <p className="mt-0.5 text-xs text-brand-muted">
                Permanent historical ledger of completed orders, guest tabs, and verified payments.
              </p>
            </div>
          </div>

          <button
            onClick={() => void fetchCompletedOrders(false)}
            disabled={isRefreshing}
            className="flex items-center gap-1.5 rounded-xl border border-border-soft bg-surface-white px-3.5 py-2 text-xs font-bold text-brand-primary shadow-xs hover:bg-surface-cream"
          >
            <RefreshCw size={14} className={isRefreshing ? "animate-spin" : ""} />
            Sync Ledger
          </button>
        </div>

        {/* Summary Card */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-border-soft bg-surface-white p-5 shadow-xs">
            <span className="text-xs font-bold uppercase text-brand-muted">Total Completed Items</span>
            <p className="mt-1 text-2xl font-black text-brand-primary">{orders.length}</p>
          </div>
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 shadow-xs">
            <span className="text-xs font-bold uppercase text-emerald-800">Settled Revenue In View</span>
            <p className="mt-1 text-2xl font-black text-emerald-700">৳{totalSettledRevenue.toFixed(2)}</p>
          </div>
          <div className="rounded-2xl border border-border-soft bg-surface-white p-5 shadow-xs">
            <span className="text-xs font-bold uppercase text-brand-muted">Audit Integrity</span>
            <p className="mt-1 text-sm font-bold text-text-main">Permanent MongoDB Storage</p>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-border-soft bg-surface-white p-4 shadow-xs md:flex-row md:items-center md:justify-between">
          {/* Search bar */}
          <div className="relative flex-1 max-w-md">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-muted" />
            <input
              type="text"
              placeholder="Search by order #, item name, or guest ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-border-soft bg-surface-warm py-2 pl-9 pr-3 text-xs outline-none focus:border-accent-gold"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Date filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-brand-muted">Period:</span>
              <div className="flex rounded-xl border border-border-soft bg-surface-warm p-1 text-xs font-bold">
                <button
                  onClick={() => setDateFilter("all")}
                  className={`rounded-lg px-3 py-1 transition ${
                    dateFilter === "all" ? "bg-brand-primary text-white" : "text-brand-muted"
                  }`}
                >
                  All History
                </button>
                <button
                  onClick={() => setDateFilter("today")}
                  className={`rounded-lg px-3 py-1 transition ${
                    dateFilter === "today" ? "bg-brand-primary text-white" : "text-brand-muted"
                  }`}
                >
                  Today
                </button>
                <button
                  onClick={() => setDateFilter("previous")}
                  className={`rounded-lg px-3 py-1 transition ${
                    dateFilter === "previous" ? "bg-brand-primary text-white" : "text-brand-muted"
                  }`}
                >
                  Past Days
                </button>
              </div>
            </div>

            {/* Table filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-brand-muted">Table:</span>
              <select
                value={tableFilter}
                onChange={(e) => setTableFilter(e.target.value)}
                className="rounded-xl border border-border-soft bg-surface-warm px-3 py-1.5 text-xs font-medium outline-none focus:border-accent-gold"
              >
                <option value="All">All Tables</option>
                {Array.from({ length: 10 }, (_, i) => {
                  const no = (i + 1).toString().padStart(2, "0");
                  return (
                    <option key={no} value={no}>
                      Table {no}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>
        </div>

        {/* Orders Table */}
        {loading ? (
          <div className="py-24 text-center text-sm font-medium text-brand-muted">
            <RefreshCw size={24} className="mx-auto mb-3 animate-spin text-brand-primary" />
            Loading historical records...
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border-soft bg-surface-white py-20 text-center text-brand-muted">
            <CheckCircle2 size={40} className="mx-auto mb-2 opacity-30" />
            <p className="text-sm font-semibold">No completed orders found.</p>
            <p className="mt-1 text-xs">When table bills are marked paid, completed orders appear here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-3xl border border-border-soft bg-surface-white shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border-soft bg-surface-cream font-bold text-brand-muted">
                <tr>
                  <th className="p-3.5">Order #</th>
                  <th className="p-3.5">Table</th>
                  <th className="p-3.5">Guest & Session</th>
                  <th className="p-3.5">Item Description</th>
                  <th className="p-3.5 text-center">Qty</th>
                  <th className="p-3.5 text-right">Unit Price</th>
                  <th className="p-3.5 text-right">Total</th>
                  <th className="p-3.5">Payment</th>
                  <th className="p-3.5">Completed At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-soft">
                {orders.map((order) => (
                  <tr key={order._id} className="hover:bg-surface-warm/50 transition">
                    <td className="p-3.5 font-mono font-bold text-brand-primary">
                      {order.orderNumber || `#${order._id.slice(-6).toUpperCase()}`}
                    </td>
                    <td className="p-3.5 font-bold">Table {order.tableNo}</td>
                    <td className="p-3.5">
                      <p className="font-bold text-text-main">{order.guestId}</p>
                      <p className="text-[10px] font-mono text-brand-muted truncate max-w-[140px]">
                        {order.sessionId}
                      </p>
                    </td>
                    <td className="p-3.5 font-bold text-text-main">{order.name}</td>
                    <td className="p-3.5 text-center">{order.quantity}</td>
                    <td className="p-3.5 text-right">৳{order.price.toFixed(2)}</td>
                    <td className="p-3.5 text-right font-black text-brand-primary">
                      ৳{order.totalAmount.toFixed(2)}
                    </td>
                    <td className="p-3.5">
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                        {order.paymentStatus || "Paid"}
                      </span>
                    </td>
                    <td className="p-3.5 text-brand-muted">
                      {new Date(order.updatedAt || order.createdAt).toLocaleDateString()}{" "}
                      {new Date(order.updatedAt || order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}


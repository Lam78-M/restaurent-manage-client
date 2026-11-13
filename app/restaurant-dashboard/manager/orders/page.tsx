"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Utensils,
  Clock,
  CheckCircle2,
  ChefHat,
  AlertCircle,
  XCircle,
  RefreshCw,
  Search,
  Filter,
  DollarSign,
  Receipt,
  Sparkles,
  CheckCircle,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import Link from "next/link";
import { API_ROUTES } from "@/lib/api-config";

interface OrderItem {
  _id: string;
  orderNumber?: string;
  guestId?: string;
  tableNo?: string;
  sessionId?: string;
  name: string;
  price: number;
  quantity: number;
  totalAmount: number;
  imageUrl?: string;
  specialInstructions?: string;
  status: "Pending" | "Confirmed" | "Preparing" | "Cooking" | "Ready" | "Served" | "Completed" | "Rejected" | string;
  rejectionReason?: string;
  paymentStatus: "Unpaid" | "Paid" | string;
  createdAt: string;
}

const ORDER_STATUS_WORKFLOW = [
  "Pending",
  "Confirmed",
  "Preparing",
  "Ready",
  "Served",
  "Completed",
] as const;

export default function ManagerOrdersPage() {
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Filters
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [tableFilter, setTableFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");

  // Rejection modal state
  const [rejectingOrder, setRejectingOrder] = useState<OrderItem | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const fetchOrders = useCallback(async (isSilent = false) => {
    try {
      if (!isSilent) setIsRefreshing(true);

      const res = await fetch(API_ROUTES.MANAGER_ORDERS, { cache: "no-store" });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to load live orders.");
      }

      if (Array.isArray(data.data)) {
        setOrders(data.data);
        setFetchError(null);
      }
    } catch (err) {
      console.error(err);
      const msg = err instanceof Error ? err.message : "Error fetching orders.";
      if (!isSilent) {
        setFetchError(msg);
        toast.error(msg);
      }
    } finally {
      if (!isSilent) {
        setLoading(false);
        setIsRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    void fetchOrders();
  }, [fetchOrders]);

  // Auto-refresh orders every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      void fetchOrders(true);
    }, 5000);
    return () => clearInterval(interval);
  }, [fetchOrders]);

  // Update Status handler
  const handleStatusChange = async (id: string, newStatus: string, reason?: string) => {
    try {
      const res = await fetch(API_ROUTES.ORDER_STATUS(id), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: newStatus,
          rejectionReason: reason || undefined,
        }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setOrders((prev) =>
          prev.map((order) =>
            order._id === id
              ? {
                  ...order,
                  status: newStatus,
                  rejectionReason: reason || order.rejectionReason,
                }
              : order
          )
        );
        toast.success(`Order updated to ${newStatus}`);
      } else {
        toast.error(data.message || "Failed to update status.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error communicating with server.");
    }
  };

  // Confirm rejection
  const submitRejection = async () => {
    if (!rejectingOrder) return;
    await handleStatusChange(rejectingOrder._id, "Rejected", rejectionReason || "Out of stock / Chef unable to prepare");
    setRejectingOrder(null);
    setRejectionReason("");
  };

  // Grouping & Filtering
  const filteredOrders = orders.filter((order) => {
    const matchesStatus =
      statusFilter === "All" ||
      order.status.toLowerCase() === statusFilter.toLowerCase() ||
      (statusFilter === "Preparing" && order.status === "Cooking");

    const matchesTable =
      tableFilter === "All" || (order.tableNo && order.tableNo === tableFilter);

    const matchesSearch =
      searchQuery === "" ||
      order.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (order.guestId && order.guestId.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (order.orderNumber && order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesStatus && matchesTable && matchesSearch;
  });

  // Group by Table and Session
  const tableGroups = new Map<string, OrderItem[]>();
  filteredOrders.forEach((order) => {
    const tableKey = order.tableNo ? `Table ${order.tableNo}` : "Unassigned Table";
    const group = tableGroups.get(tableKey) ?? [];
    group.push(order);
    tableGroups.set(tableKey, group);
  });

  // Available tables list
  const availableTables = Array.from(
    new Set(orders.map((o) => o.tableNo).filter(Boolean))
  ).sort() as string[];

  // Render Status Badge
  const renderStatusBadge = (status: string) => {
    switch (status) {
      case "Pending":
        return (
          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
            Pending Approval
          </span>
        );
      case "Confirmed":
        return (
          <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-bold text-blue-800">
            Confirmed
          </span>
        );
      case "Preparing":
      case "Cooking":
        return (
          <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-[11px] font-bold text-purple-800">
            Preparing
          </span>
        );
      case "Ready":
        return (
          <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-[11px] font-bold text-teal-800">
            Ready to Serve
          </span>
        );
      case "Served":
        return (
          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
            Served
          </span>
        );
      case "Completed":
        return (
          <span className="rounded-full bg-green-800 px-2.5 py-0.5 text-[11px] font-bold text-white">
            Completed
          </span>
        );
      case "Rejected":
        return (
          <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-800">
            Rejected
          </span>
        );
      default:
        return (
          <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-[11px] font-bold text-gray-800">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen bg-surface-warm p-4 md:p-8 text-text-main">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-brand-primary md:text-3xl">
                Manager Order Pipeline 📋
              </h1>
              <span className="rounded-full bg-accent-gold/20 px-3 py-0.5 text-xs font-bold text-brand-primary">
                {orders.length} Active Orders
              </span>
            </div>
            <p className="mt-1 text-xs text-brand-muted">
              Live customer orders workflow: Pending → Confirmed → Preparing → Ready → Served → Completed.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => void fetchOrders(false)}
              disabled={isRefreshing}
              className="flex items-center gap-1.5 rounded-xl border border-border-soft bg-surface-white px-3.5 py-2 text-xs font-bold text-brand-primary shadow-xs transition hover:bg-surface-cream"
            >
              <RefreshCw size={14} className={isRefreshing ? "animate-spin" : ""} />
              {isRefreshing ? "Syncing..." : "Refresh"}
            </button>

            <Link
              href="/restaurant-dashboard/manager/kitchen"
              className="flex items-center gap-1.5 rounded-xl bg-brand-primary px-3.5 py-2 text-xs font-bold text-white shadow-md hover:bg-accent-hover"
            >
              <ChefHat size={15} /> Kitchen KDS View
            </Link>

            <Link
              href="/restaurant-dashboard/manager/billing"
              className="flex items-center gap-1.5 rounded-xl border border-accent-gold/40 bg-surface-cream px-3.5 py-2 text-xs font-bold text-brand-primary shadow-xs hover:bg-border-soft"
            >
              <Receipt size={15} /> Billing & Invoices
            </Link>
          </div>
        </div>

        {/* Filters and Controls */}
        <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-border-soft bg-surface-white p-4 shadow-xs md:flex-row md:items-center md:justify-between">
          {/* Search bar */}
          <div className="relative flex-1 max-w-md">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-muted" />
            <input
              type="text"
              placeholder="Search by order #, item name, or guest..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-border-soft bg-surface-warm py-2 pl-9 pr-3 text-xs outline-none focus:border-accent-gold"
            />
          </div>

          {/* Table filter */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-brand-muted">Table:</span>
            <select
              value={tableFilter}
              onChange={(e) => setTableFilter(e.target.value)}
              className="rounded-xl border border-border-soft bg-surface-warm px-3 py-1.5 text-xs font-medium outline-none focus:border-accent-gold"
            >
              <option value="All">All Tables</option>
              {availableTables.map((t) => (
                <option key={t} value={t}>
                  Table {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div className="no-scrollbar mb-6 flex gap-1.5 overflow-x-auto pb-1">
          {[
            "All",
            "Pending",
            "Confirmed",
            "Preparing",
            "Ready",
            "Served",
            "Completed",
            "Rejected",
          ].map((status) => {
            const count =
              status === "All"
                ? orders.length
                : orders.filter((o) =>
                    status === "Preparing"
                      ? o.status === "Preparing" || o.status === "Cooking"
                      : o.status === status
                  ).length;

            return (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`flex items-center gap-1.5 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-bold transition ${
                  statusFilter === status
                    ? "bg-brand-primary text-white shadow-md shadow-brand-primary/10"
                    : "border border-border-soft bg-surface-white text-brand-muted hover:bg-surface-cream"
                }`}
              >
                <span>{status}</span>
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                    statusFilter === status
                      ? "bg-accent-gold text-brand-primary"
                      : "bg-surface-cream text-brand-muted"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Content */}
        {loading ? (
          <div className="py-24 text-center text-sm font-medium text-brand-muted">
            <RefreshCw size={24} className="mx-auto mb-3 animate-spin text-brand-primary" />
            Loading active restaurant orders...
          </div>
        ) : fetchError ? (
          <div className="rounded-3xl border border-dashed border-status-danger-border bg-surface-white py-16 text-center text-sm text-status-danger-text">
            {fetchError}
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border-soft bg-surface-white py-20 text-center text-brand-muted">
            <Utensils size={40} className="mx-auto mb-2 opacity-30" />
            <p className="text-sm font-semibold">No orders matching your criteria.</p>
            <p className="mt-1 text-xs">Orders scanned from tables will show up here automatically.</p>
          </div>
        ) : (
          <div className="space-y-8">
            {Array.from(tableGroups, ([tableLabel, tableOrders]) => {
              const tableTotal = tableOrders.reduce((sum, o) => sum + o.totalAmount, 0);
              const tableNoRaw = tableOrders[0]?.tableNo || "01";
              const sessionId = tableOrders[0]?.sessionId;

              return (
                <div
                  key={tableLabel}
                  className="rounded-3xl border border-border-soft bg-surface-white p-5 shadow-sm transition hover:shadow-md"
                >
                  {/* Table Group Banner */}
                  <div className="mb-4 flex flex-col justify-between gap-3 border-b border-border-soft pb-4 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-primary text-accent-gold font-black">
                        {tableNoRaw}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="text-base font-black text-brand-primary">
                            {tableLabel}
                          </h2>
                          <span className="rounded-full bg-surface-cream px-2 py-0.5 text-[10px] font-bold text-brand-muted">
                            {tableOrders.length} {tableOrders.length === 1 ? "item" : "items"}
                          </span>
                        </div>
                        <p className="text-[11px] font-mono text-brand-muted">
                          Session: {sessionId || "N/A"} • Guest: {tableOrders[0]?.guestId || "N/A"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <span className="text-[10px] uppercase font-bold text-brand-muted">Subtotal</span>
                        <p className="text-base font-black text-brand-primary">৳{tableTotal.toFixed(2)}</p>
                      </div>

                      <Link
                        href={`/restaurant-dashboard/manager/billing?tableNo=${tableNoRaw}`}
                        className="rounded-xl border border-accent-gold/40 bg-surface-cream px-3 py-2 text-xs font-bold text-brand-primary hover:bg-border-soft"
                      >
                        Generate Bill
                      </Link>
                    </div>
                  </div>

                  {/* Orders Grid inside Table */}
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {tableOrders.map((order) => {
                      const isPending = order.status === "Pending";
                      const isRejected = order.status === "Rejected";

                      return (
                        <div
                          key={order._id}
                          className={`flex flex-col justify-between rounded-2xl border p-4 transition ${
                            isPending
                              ? "border-amber-300 bg-amber-50/40"
                              : isRejected
                              ? "border-rose-200 bg-rose-50/40 opacity-75"
                              : "border-border-soft bg-surface-warm"
                          }`}
                        >
                          <div>
                            {/* Card Top: Order Number & Badges */}
                            <div className="mb-2 flex items-center justify-between">
                              <span className="font-mono text-[11px] font-bold text-brand-muted">
                                {order.orderNumber || `#${order._id.slice(-6).toUpperCase()}`}
                              </span>
                              <div className="flex gap-1.5">
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                    order.paymentStatus === "Paid"
                                      ? "bg-emerald-100 text-emerald-700"
                                      : "bg-amber-100 text-amber-700"
                                  }`}
                                >
                                  {order.paymentStatus || "Unpaid"}
                                </span>
                                {renderStatusBadge(order.status)}
                              </div>
                            </div>

                            {/* Item Details */}
                            <div className="flex gap-3">
                              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-surface-cream">
                                {order.imageUrl ? (
                                  <img
                                    src={order.imageUrl}
                                    alt={order.name}
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <div className="flex h-full items-center justify-center text-brand-muted">
                                    <Utensils size={20} />
                                  </div>
                                )}
                              </div>

                              <div className="flex-1">
                                <h3 className="text-sm font-bold text-text-main line-clamp-1">
                                  {order.name}
                                </h3>
                                <p className="text-xs text-brand-muted">
                                  Qty: <strong className="text-text-main">{order.quantity}</strong> × ৳{order.price}
                                </p>
                                <p className="text-xs font-black text-brand-primary">
                                  Total: ৳{order.totalAmount}
                                </p>
                                <p className="mt-1 text-[10px] text-brand-muted">
                                  {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </p>
                              </div>
                            </div>

                            {order.rejectionReason && (
                              <p className="mt-2 rounded-lg bg-rose-100/70 p-2 text-[11px] text-rose-800">
                                <strong>Rejection Reason:</strong> {order.rejectionReason}
                              </p>
                            )}
                          </div>

                          {/* Lifecycle Action Buttons */}
                          <div className="mt-4 border-t border-border-soft pt-3">
                            <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-brand-muted">
                              Advance Lifecycle:
                            </span>

                            {isPending ? (
                              <div className="grid grid-cols-2 gap-2">
                                <button
                                  onClick={() => handleStatusChange(order._id, "Confirmed")}
                                  className="flex items-center justify-center gap-1 rounded-xl bg-blue-600 py-2 text-xs font-bold text-white shadow-xs hover:bg-blue-700"
                                >
                                  <CheckCircle2 size={13} /> Accept
                                </button>
                                <button
                                  onClick={() => setRejectingOrder(order)}
                                  className="flex items-center justify-center gap-1 rounded-xl border border-rose-300 bg-rose-50 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                                >
                                  <XCircle size={13} /> Reject
                                </button>
                              </div>
                            ) : (
                              <div className="grid grid-cols-3 gap-1 text-[10px] font-bold">
                                {["Preparing", "Ready", "Served"].map((st) => (
                                  <button
                                    key={st}
                                    onClick={() => handleStatusChange(order._id, st)}
                                    className={`rounded-lg py-1.5 transition ${
                                      order.status === st || (st === "Preparing" && order.status === "Cooking")
                                        ? "bg-brand-primary text-white shadow-xs"
                                        : "bg-surface-white border border-border-soft text-brand-muted hover:bg-surface-cream"
                                    }`}
                                  >
                                    {st}
                                  </button>
                                ))}
                              </div>
                            )}

                            {order.status === "Served" && (
                              <button
                                onClick={() => handleStatusChange(order._id, "Completed")}
                                className="mt-2 w-full rounded-lg bg-green-700 py-1.5 text-[11px] font-bold text-white hover:bg-green-800"
                              >
                                Mark Order Completed
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Rejection Modal */}
        <AnimatePresence>
          {rejectingOrder && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="w-full max-w-md rounded-3xl bg-surface-white p-6 shadow-2xl"
              >
                <div className="flex items-center gap-2 text-rose-600">
                  <AlertCircle size={22} />
                  <h3 className="text-base font-bold text-text-main">Decline Customer Order</h3>
                </div>

                <p className="mt-2 text-xs text-brand-muted">
                  Are you sure you want to decline <strong>{rejectingOrder.name}</strong> (Qty: {rejectingOrder.quantity}) from Table {rejectingOrder.tableNo}?
                </p>

                <div className="mt-4">
                  <label className="mb-1 block text-xs font-semibold text-text-main">
                    Optional Reason for Customer:
                  </label>
                  <input
                    type="text"
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="e.g. Ingredient out of stock, kitchen busy..."
                    className="w-full rounded-xl border border-border-soft bg-surface-warm p-2.5 text-xs outline-none focus:border-rose-400"
                  />
                </div>

                <div className="mt-6 flex justify-end gap-2">
                  <button
                    onClick={() => {
                      setRejectingOrder(null);
                      setRejectionReason("");
                    }}
                    className="rounded-xl border border-border-soft px-4 py-2 text-xs font-semibold text-brand-muted hover:bg-surface-cream"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={submitRejection}
                    className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
                  >
                    Confirm Rejection
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

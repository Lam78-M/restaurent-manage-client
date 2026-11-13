"use client";

import { useEffect, useState, useCallback } from "react";
import {
  ChefHat,
  Clock,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Flame,
  Bell,
  Utensils,
  Sparkles,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { API_ROUTES } from "@/lib/api-config";

interface KitchenOrder {
  _id: string;
  orderNumber?: string;
  tableNo: string;
  sessionId: string;
  guestId: string;
  name: string;
  quantity: number;
  specialInstructions?: string;
  status: "Confirmed" | "Preparing" | "Ready" | "Served";
  createdAt: string;
}

export default function KitchenKDSPage() {
  const [orders, setOrders] = useState<KitchenOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [filterStage, setFilterStage] = useState<string>("All");

  const fetchKitchenQueue = useCallback(async (isSilent = false) => {
    try {
      if (!isSilent) setIsRefreshing(true);

      const res = await fetch(API_ROUTES.KITCHEN_ORDERS, { cache: "no-store" });
      const data = await res.json();

      if (res.ok && data.success && Array.isArray(data.data)) {
        setOrders(data.data);
      }
    } catch (err) {
      console.error(err);
      if (!isSilent) toast.error("Could not fetch kitchen orders.");
    } finally {
      if (!isSilent) {
        setLoading(false);
        setIsRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    void fetchKitchenQueue();
  }, [fetchKitchenQueue]);

  // Polling every 4 seconds for immediate kitchen tickets
  useEffect(() => {
    const interval = setInterval(() => {
      void fetchKitchenQueue(true);
    }, 4000);
    return () => clearInterval(interval);
  }, [fetchKitchenQueue]);

  const updateStatus = async (id: string, newStatus: "Preparing" | "Ready" | "Served") => {
    try {
      const res = await fetch(API_ROUTES.ORDER_STATUS(id), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        if (newStatus === "Served") {
          // Remove from active cooking queue
          setOrders((prev) => prev.filter((o) => o._id !== id));
          toast.success("Order marked as served to table!");
        } else {
          setOrders((prev) =>
            prev.map((o) => (o._id === id ? { ...o, status: newStatus } : o))
          );
          toast.success(`Kitchen status updated: ${newStatus}`);
        }
      } else {
        toast.error(data.message || "Failed to update kitchen order.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error communicating with server.");
    }
  };

  const filteredOrders = orders.filter((order) => {
    if (filterStage === "All") return true;
    return order.status === filterStage;
  });

  // Calculate elapsed minutes since ticket arrived
  const getElapsedMinutes = (dateStr: string) => {
    const elapsed = Math.floor((Date.now() - new Date(dateStr).getTime()) / 60000);
    return Math.max(0, elapsed);
  };

  return (
    <div className="min-h-screen bg-surface-warm p-4 md:p-8 text-text-main">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-primary text-accent-gold">
              <ChefHat size={28} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black text-brand-primary md:text-3xl">
                  Kitchen Display System (KDS)
                </h1>
                <span className="flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-bold text-emerald-800">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
                  Live Station
                </span>
              </div>
              <p className="mt-0.5 text-xs text-brand-muted">
                Real-time tickets for kitchen chefs & food prep crew.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => void fetchKitchenQueue(false)}
              disabled={isRefreshing}
              className="flex items-center gap-1.5 rounded-xl border border-border-soft bg-surface-white px-3.5 py-2 text-xs font-bold text-brand-primary shadow-xs hover:bg-surface-cream"
            >
              <RefreshCw size={14} className={isRefreshing ? "animate-spin" : ""} />
              Sync Station
            </button>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="mb-6 flex gap-2">
          {["All", "Confirmed", "Preparing", "Ready"].map((stage) => {
            const count =
              stage === "All"
                ? orders.length
                : orders.filter((o) => o.status === stage).length;

            return (
              <button
                key={stage}
                onClick={() => setFilterStage(stage)}
                className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                  filterStage === stage
                    ? "bg-brand-primary text-white shadow-md shadow-brand-primary/10"
                    : "border border-border-soft bg-surface-white text-brand-muted hover:bg-surface-cream"
                }`}
              >
                <span>{stage === "Confirmed" ? "New Confirmed" : stage}</span>
                <span className="rounded-full bg-surface-cream px-1.5 py-0.2 text-[10px] text-brand-primary font-bold">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Tickets Grid */}
        {loading ? (
          <div className="py-24 text-center text-sm font-medium text-brand-muted">
            <RefreshCw size={24} className="mx-auto mb-3 animate-spin text-brand-primary" />
            Loading active kitchen tickets...
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border-soft bg-surface-white py-20 text-center text-brand-muted">
            <ChefHat size={48} className="mx-auto mb-3 opacity-25" />
            <p className="text-base font-bold text-text-main">Kitchen Queue is Clear!</p>
            <p className="mt-1 text-xs">All orders have been prepared and served to tables.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <AnimatePresence>
              {filteredOrders.map((order) => {
                const elapsedMin = getElapsedMinutes(order.createdAt);
                const isOverdue = elapsedMin > 20;
                const isPreparing = order.status === "Preparing";
                const isReady = order.status === "Ready";

                return (
                  <motion.div
                    key={order._id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className={`flex flex-col justify-between rounded-3xl border-2 p-5 shadow-sm transition hover:shadow-md ${
                      isReady
                        ? "border-teal-400 bg-teal-50/50"
                        : isPreparing
                        ? "border-purple-400 bg-purple-50/50"
                        : "border-blue-400 bg-blue-50/40"
                    }`}
                  >
                    <div>
                      {/* Ticket Header */}
                      <div className="flex items-center justify-between border-b border-border-soft/70 pb-3">
                        <div className="flex items-center gap-2">
                          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-primary text-xs font-black text-accent-gold">
                            T{order.tableNo}
                          </span>
                          <div>
                            <p className="text-xs font-black text-brand-primary">
                              Table {order.tableNo}
                            </p>
                            <p className="text-[10px] font-mono text-brand-muted">
                              {order.orderNumber || `#${order._id.slice(-5).toUpperCase()}`}
                            </p>
                          </div>
                        </div>

                        {/* Elapsed Timer */}
                        <div
                          className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                            isOverdue
                              ? "bg-rose-100 text-rose-700 animate-pulse"
                              : "bg-surface-white text-brand-muted border border-border-soft"
                          }`}
                        >
                          <Clock size={12} />
                          <span>{elapsedMin}m ago</span>
                        </div>
                      </div>

                      {/* Item Info */}
                      <div className="mt-4">
                        <div className="flex items-start justify-between gap-2">
                          <h2 className="text-base font-black text-text-main leading-snug">
                            {order.name}
                          </h2>
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-primary text-xs font-black text-white">
                            ×{order.quantity}
                          </span>
                        </div>

                        {order.specialInstructions && (
                          <div className="mt-2.5 rounded-xl border border-amber-200 bg-amber-50 p-2 text-[11px] font-semibold text-amber-900">
                            <strong>Note:</strong> {order.specialInstructions}
                          </div>
                        )}

                        <div className="mt-3 flex items-center justify-between text-xs text-brand-muted">
                          <span>Status:</span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              isReady
                                ? "bg-teal-200 text-teal-900"
                                : isPreparing
                                ? "bg-purple-200 text-purple-900"
                                : "bg-blue-200 text-blue-900"
                            }`}
                          >
                            {order.status}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Quick Chef Actions */}
                    <div className="mt-5 border-t border-border-soft/70 pt-3">
                      {order.status === "Confirmed" && (
                        <button
                          onClick={() => updateStatus(order._id, "Preparing")}
                          className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-purple-600 py-2.5 text-xs font-bold text-white shadow-md hover:bg-purple-700 transition"
                        >
                          <Flame size={15} /> Start Preparing
                        </button>
                      )}

                      {order.status === "Preparing" && (
                        <button
                          onClick={() => updateStatus(order._id, "Ready")}
                          className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-teal-600 py-2.5 text-xs font-bold text-white shadow-md hover:bg-teal-700 transition"
                        >
                          <Sparkles size={15} /> Mark as Ready
                        </button>
                      )}

                      {order.status === "Ready" && (
                        <button
                          onClick={() => updateStatus(order._id, "Served")}
                          className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white shadow-md hover:bg-emerald-700 transition"
                        >
                          <CheckCircle2 size={15} /> Mark as Served
                        </button>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}


"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Utensils,
  CheckCircle2,
  ChefHat,
  XCircle,
  RefreshCw,
  Search,
  Receipt,
} from "lucide-react";
import toast from "react-hot-toast";
import { getManagerTenantApi } from "@/lib/api-config";
import { useRestaurant } from "@/lib/restaurant-context";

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
  specialInstructions?: string;
  status: string;
  rejectionReason?: string;
  paymentStatus: string;
  createdAt: string;
}

export default function TenantManagerOrdersPage() {
  const { slug, currency } = useRestaurant();
  const api = getManagerTenantApi(slug);
  const base = `/${slug}/manager`;

  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const fetchOrders = useCallback(
    async (isSilent = false) => {
      try {
        if (!isSilent) setIsRefreshing(true);
        const res = await fetch(api.ORDERS, { cache: "no-store" });
        const data = await res.json();
        if (res.ok && data.success && Array.isArray(data.data)) {
          setOrders(data.data);
        } else if (!isSilent) {
          toast.error(data.message || "Failed to load orders.");
        }
      } catch {
        if (!isSilent) toast.error("Error fetching orders.");
      } finally {
        if (!isSilent) {
          setLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    [api.ORDERS]
  );

  useEffect(() => {
    const t = window.setTimeout(() => void fetchOrders(false), 0);
    const interval = window.setInterval(() => void fetchOrders(true), 5000);
    return () => {
      window.clearTimeout(t);
      window.clearInterval(interval);
    };
  }, [fetchOrders]);

  const handleStatusChange = async (id: string, newStatus: string, rejectionReason?: string) => {
    try {
      const res = await fetch(api.ORDER_STATUS(id), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus, rejectionReason }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(`Order updated to ${newStatus}`);
        await fetchOrders(true);
      } else {
        toast.error(data.message || "Failed to update order status.");
      }
    } catch {
      toast.error("Error updating order status.");
    }
  };

  const filtered = orders.filter((o) => {
    const matchStatus = statusFilter === "All" || o.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchSearch =
      !q ||
      o.name.toLowerCase().includes(q) ||
      (o.orderNumber || "").toLowerCase().includes(q) ||
      (o.guestId || "").toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const groups = new Map<string, OrderItem[]>();
  filtered.forEach((o) => {
    const key = `Table ${o.tableNo || "01"}`;
    const list = groups.get(key) || [];
    list.push(o);
    groups.set(key, list);
  });

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-black text-brand-primary md:text-3xl">
            Order Pipeline ({orders.length} Active)
          </h1>
          <p className="mt-1 text-xs text-brand-muted">
            Pending → Confirmed → Preparing → Ready → Served → Completed
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => void fetchOrders(false)}
            className="flex items-center gap-1.5 rounded-xl border border-border-soft bg-surface-white px-3.5 py-2 text-xs font-bold text-brand-primary"
          >
            <RefreshCw size={14} className={isRefreshing ? "animate-spin" : ""} /> Refresh
          </button>
          <Link
            href={`${base}/kitchen`}
            className="flex items-center gap-1.5 rounded-xl bg-brand-primary px-3.5 py-2 text-xs font-bold text-white"
          >
            <ChefHat size={15} /> KDS View
          </Link>
          <Link
            href={`${base}/billing`}
            className="flex items-center gap-1.5 rounded-xl border border-accent-gold/40 bg-surface-cream px-3.5 py-2 text-xs font-bold text-brand-primary"
          >
            <Receipt size={15} /> Billing
          </Link>
        </div>
      </div>

      <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-border-soft bg-surface-white p-4 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-muted" />
          <input
            type="text"
            placeholder="Search order #, item, or guest..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-border-soft bg-surface-warm py-2 pl-9 pr-3 text-xs outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {["All", "Pending", "Confirmed", "Preparing", "Ready", "Served", "Rejected"].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                statusFilter === st
                  ? "bg-brand-primary text-white"
                  : "border border-border-soft bg-surface-warm text-brand-muted"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center text-sm text-brand-muted">Loading orders...</div>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border-soft bg-surface-white py-20 text-center text-brand-muted">
          <Utensils size={38} className="mx-auto mb-2 opacity-30" />
          <p className="text-sm font-semibold">No active orders.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {Array.from(groups, ([label, tableOrders]) => (
            <div key={label} className="rounded-3xl border border-border-soft bg-surface-white p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between border-b border-border-soft pb-3">
                <h2 className="text-base font-black text-brand-primary">
                  {label} ({tableOrders.length} items)
                </h2>
                <span className="text-sm font-black text-brand-primary">
                  {currency}
                  {tableOrders.reduce((s, o) => s + o.totalAmount, 0).toFixed(2)}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {tableOrders.map((order) => (
                  <div key={order._id} className="rounded-2xl border border-border-soft bg-surface-warm p-4">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-mono font-bold text-brand-muted">{order.orderNumber}</span>
                      <span className="rounded-full bg-surface-white px-2 py-0.5 font-bold">
                        {order.status}
                      </span>
                    </div>
                    <h3 className="mt-2 text-sm font-bold">{order.name}</h3>
                    <p className="text-xs text-brand-muted">
                      Qty {order.quantity} × {currency}
                      {order.price} = <strong>{currency}{order.totalAmount}</strong>
                    </p>
                    {order.specialInstructions && (
                      <p className="mt-1 text-[11px] italic text-brand-muted">
                        Note: {order.specialInstructions}
                      </p>
                    )}
                    <div className="mt-3 flex flex-wrap gap-1.5 border-t border-border-soft pt-3">
                      {order.status === "Pending" && (
                        <>
                          <button
                            onClick={() => handleStatusChange(order._id, "Confirmed")}
                            className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-blue-600 py-1.5 text-xs font-bold text-white"
                          >
                            <CheckCircle2 size={13} /> Accept
                          </button>
                          <button
                            onClick={() =>
                              handleStatusChange(order._id, "Rejected", "Unavailable right now")
                            }
                            className="flex flex-1 items-center justify-center gap-1 rounded-xl border border-rose-300 bg-rose-50 py-1.5 text-xs font-bold text-rose-700"
                          >
                            <XCircle size={13} /> Reject
                          </button>
                        </>
                      )}
                      {order.status === "Confirmed" && (
                        <button
                          onClick={() => handleStatusChange(order._id, "Preparing")}
                          className="w-full rounded-xl bg-purple-600 py-1.5 text-xs font-bold text-white"
                        >
                          Start Preparing
                        </button>
                      )}
                      {order.status === "Preparing" && (
                        <button
                          onClick={() => handleStatusChange(order._id, "Ready")}
                          className="w-full rounded-xl bg-teal-600 py-1.5 text-xs font-bold text-white"
                        >
                          Mark Ready
                        </button>
                      )}
                      {order.status === "Ready" && (
                        <button
                          onClick={() => handleStatusChange(order._id, "Served")}
                          className="w-full rounded-xl bg-emerald-600 py-1.5 text-xs font-bold text-white"
                        >
                          Mark Served
                        </button>
                      )}
                      {order.status === "Served" && (
                        <button
                          onClick={() => handleStatusChange(order._id, "Completed")}
                          className="w-full rounded-xl bg-green-800 py-1.5 text-xs font-bold text-white"
                        >
                          Mark Completed
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

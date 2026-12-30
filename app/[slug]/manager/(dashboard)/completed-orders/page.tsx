"use client";

import { useEffect, useState, useCallback } from "react";
import { CheckCircle2, Search, RefreshCw } from "lucide-react";
import { getManagerTenantApi } from "@/lib/api-config";
import { useRestaurant } from "@/lib/restaurant-context";

export default function TenantCompletedOrdersPage() {
  const { slug, currency } = useRestaurant();
  const api = getManagerTenantApi(slug);

  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState<"all" | "today" | "previous">("all");
  const [searchQuery, setSearchQuery] = useState("");

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ dateFilter });
      if (searchQuery) params.set("search", searchQuery);
      const res = await fetch(`${api.COMPLETED_ORDERS}?${params.toString()}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (res.ok && data.success) setOrders(data.data);
    } finally {
      setLoading(false);
    }
  }, [api.COMPLETED_ORDERS, dateFilter, searchQuery]);

  useEffect(() => {
    const t = window.setTimeout(() => void fetchOrders(), 0);
    return () => window.clearTimeout(t);
  }, [fetchOrders]);

  const totalRevenue = orders.reduce((s, o) => s + (o.totalAmount || 0), 0);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-primary text-accent-gold">
            <CheckCircle2 size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-black text-brand-primary">Completed Orders</h1>
            <p className="text-xs text-brand-muted">
              Permanent order history for /{slug} • Total: {currency}
              {totalRevenue.toFixed(2)}
            </p>
          </div>
        </div>
        <button
          onClick={() => void fetchOrders()}
          className="flex items-center gap-1.5 rounded-xl border border-border-soft bg-surface-white px-3.5 py-2 text-xs font-bold"
        >
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-border-soft bg-surface-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-muted" />
          <input
            type="text"
            placeholder="Search order #, item, guest..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-border-soft bg-surface-warm py-2 pl-9 pr-3 text-xs outline-none"
          />
        </div>
        <div className="flex gap-1.5">
          {(["all", "today", "previous"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setDateFilter(f)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold capitalize ${
                dateFilter === f ? "bg-brand-primary text-white" : "bg-surface-warm text-brand-muted"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="py-16 text-center text-sm text-brand-muted">Loading completed orders...</p>
      ) : orders.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border-soft bg-surface-white py-16 text-center text-xs text-brand-muted">
          No completed orders found for this filter.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-border-soft bg-surface-white shadow-xs">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border-soft bg-surface-cream font-bold text-brand-muted">
              <tr>
                <th className="p-3.5">Order #</th>
                <th className="p-3.5">Table</th>
                <th className="p-3.5">Item</th>
                <th className="p-3.5 text-center">Qty</th>
                <th className="p-3.5 text-right">Total</th>
                <th className="p-3.5">Payment</th>
                <th className="p-3.5">Completed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-soft">
              {orders.map((order) => (
                <tr key={order._id}>
                  <td className="p-3.5 font-mono font-bold text-brand-primary">{order.orderNumber}</td>
                  <td className="p-3.5">Table {order.tableNo}</td>
                  <td className="p-3.5 font-bold">{order.name}</td>
                  <td className="p-3.5 text-center">{order.quantity}</td>
                  <td className="p-3.5 text-right font-black">
                    {currency}
                    {Number(order.totalAmount || 0).toFixed(2)}
                  </td>
                  <td className="p-3.5">{order.paymentStatus}</td>
                  <td className="p-3.5 text-brand-muted">
                    {new Date(order.updatedAt || order.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

"use client";

import { useEffect, useState, useCallback } from "react";
import { ChefHat, RefreshCw, Flame, Sparkles, CheckCircle2 } from "lucide-react";
import toast from "react-hot-toast";
import { getManagerTenantApi } from "@/lib/api-config";
import { useRestaurant } from "@/lib/restaurant-context";

interface KitchenOrder {
  _id: string;
  orderNumber?: string;
  tableNo: string;
  name: string;
  quantity: number;
  specialInstructions?: string;
  status: "Confirmed" | "Preparing" | "Ready";
  createdAt: string;
}

export default function TenantKitchenPage() {
  const { slug } = useRestaurant();
  const api = getManagerTenantApi(slug);
  const [orders, setOrders] = useState<KitchenOrder[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchQueue = useCallback(async () => {
    try {
      const res = await fetch(api.KITCHEN_ORDERS, { cache: "no-store" });
      const data = await res.json();
      if (res.ok && data.success && Array.isArray(data.data)) {
        setOrders(data.data);
      }
    } finally {
      setLoading(false);
    }
  }, [api.KITCHEN_ORDERS]);

  useEffect(() => {
    const t = window.setTimeout(() => void fetchQueue(), 0);
    const interval = window.setInterval(() => void fetchQueue(), 4000);
    return () => {
      window.clearTimeout(t);
      window.clearInterval(interval);
    };
  }, [fetchQueue]);

  const advance = async (id: string, status: "Preparing" | "Ready" | "Served") => {
    const res = await fetch(api.ORDER_STATUS(id), {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      toast.success(`Updated to ${status}`);
      void fetchQueue();
    } else {
      toast.error(data.message || "Update failed.");
    }
  };

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-primary text-accent-gold">
            <ChefHat size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-black text-brand-primary">Kitchen Display (KDS)</h1>
            <p className="text-xs text-brand-muted">Live preparation tickets for /{slug}</p>
          </div>
        </div>
        <button
          onClick={() => void fetchQueue()}
          className="flex items-center gap-1.5 rounded-xl border border-border-soft bg-surface-white px-3.5 py-2 text-xs font-bold text-brand-primary"
        >
          <RefreshCw size={14} /> Sync
        </button>
      </div>

      {loading ? (
        <div className="py-20 text-center text-sm text-brand-muted">Loading tickets...</div>
      ) : orders.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border-soft bg-surface-white py-20 text-center text-brand-muted">
          <ChefHat size={44} className="mx-auto mb-2 opacity-25" />
          <p className="text-sm font-bold">Kitchen queue is clear!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {orders.map((order) => (
            <div key={order._id} className="flex flex-col justify-between rounded-3xl border-2 border-border-soft bg-surface-white p-5 shadow-xs">
              <div>
                <div className="flex items-center justify-between border-b border-border-soft pb-3">
                  <span className="rounded-xl bg-brand-primary px-3 py-1 text-xs font-black text-accent-gold">
                    Table {order.tableNo}
                  </span>
                  <span className="text-[11px] font-bold text-brand-muted">{order.status}</span>
                </div>
                <h3 className="mt-4 text-base font-black">
                  {order.name} <span className="text-accent-hover">×{order.quantity}</span>
                </h3>
                {order.specialInstructions && (
                  <p className="mt-2 rounded-xl bg-amber-50 p-2 text-[11px] font-semibold text-amber-900">
                    Note: {order.specialInstructions}
                  </p>
                )}
              </div>
              <div className="mt-5">
                {order.status === "Confirmed" && (
                  <button
                    onClick={() => advance(order._id, "Preparing")}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-purple-600 py-2.5 text-xs font-bold text-white"
                  >
                    <Flame size={14} /> Start Preparing
                  </button>
                )}
                {order.status === "Preparing" && (
                  <button
                    onClick={() => advance(order._id, "Ready")}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-teal-600 py-2.5 text-xs font-bold text-white"
                  >
                    <Sparkles size={14} /> Mark Ready
                  </button>
                )}
                {order.status === "Ready" && (
                  <button
                    onClick={() => advance(order._id, "Served")}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white"
                  >
                    <CheckCircle2 size={14} /> Mark Served
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

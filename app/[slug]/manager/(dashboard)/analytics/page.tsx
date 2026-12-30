"use client";

import { useEffect, useState, useCallback } from "react";
import { TrendingUp, DollarSign, ShoppingBag, RefreshCw, Award } from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { getManagerTenantApi } from "@/lib/api-config";
import { useRestaurant } from "@/lib/restaurant-context";

const COLORS = ["#17251e", "#d6ae75", "#2563eb", "#9333ea", "#059669", "#ea580c"];

export default function TenantAnalyticsPage() {
  const { slug, currency } = useRestaurant();
  const api = getManagerTenantApi(slug);

  const [loading, setLoading] = useState(true);
  const [revenueData, setRevenueData] = useState<any[]>([]);
  const [categoryData, setCategoryData] = useState<any[]>([]);
  const [popularItems, setPopularItems] = useState<any[]>([]);
  const [totalSales, setTotalSales] = useState(0);
  const [orderCount, setOrderCount] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [invRes, ordRes] = await Promise.all([
        fetch(api.INVOICES, { cache: "no-store" }),
        fetch(`${api.COMPLETED_ORDERS}?dateFilter=all`, { cache: "no-store" }),
      ]);
      const invData = await invRes.json();
      const ordData = await ordRes.json();
      const invoices = invData.success && Array.isArray(invData.data) ? invData.data : [];
      const orders = ordData.success && Array.isArray(ordData.data) ? ordData.data : [];

      setTotalSales(invoices.reduce((s: number, i: any) => s + (i.grandTotal || 0), 0));
      setOrderCount(orders.length);

      const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const dayMap = new Map(days.map((d) => [d, 0]));
      invoices.forEach((inv: any) => {
        const d = days[new Date(inv.createdAt).getDay()];
        dayMap.set(d, (dayMap.get(d) || 0) + (inv.grandTotal || 0));
      });
      setRevenueData(Array.from(dayMap, ([day, revenue]) => ({ day, revenue: Math.round(revenue) })));

      const catMap = new Map<string, number>();
      const itemMap = new Map<string, { name: string; count: number; revenue: number }>();
      orders.forEach((o: any) => {
        const cat = o.category || "General";
        catMap.set(cat, (catMap.get(cat) || 0) + (o.quantity || 1));
        const cur = itemMap.get(o.name) || { name: o.name, count: 0, revenue: 0 };
        cur.count += o.quantity || 1;
        cur.revenue += o.totalAmount || 0;
        itemMap.set(o.name, cur);
      });

      setCategoryData(Array.from(catMap, ([name, value]) => ({ name, value })));
      setPopularItems(Array.from(itemMap.values()).sort((a, b) => b.count - a.count).slice(0, 5));
    } finally {
      setLoading(false);
    }
  }, [api.INVOICES, api.COMPLETED_ORDERS]);

  useEffect(() => {
    const t = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(t);
  }, [load]);

  const aov = orderCount > 0 ? (totalSales / orderCount).toFixed(2) : "0.00";

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-primary text-accent-gold">
            <TrendingUp size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-black text-brand-primary">Sales Analytics</h1>
            <p className="text-xs text-brand-muted">
              Real MongoDB sales metrics exclusively for /{slug} (no fake placeholder data).
            </p>
          </div>
        </div>
        <button
          onClick={() => void load()}
          className="flex items-center gap-1.5 rounded-xl border border-border-soft bg-surface-white px-3.5 py-2 text-xs font-bold"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-3xl border border-border-soft bg-surface-white p-5">
          <p className="flex items-center justify-between text-xs font-bold uppercase text-brand-muted">
            Cumulative Revenue <DollarSign size={16} />
          </p>
          <p className="mt-2 text-2xl font-black text-brand-primary">
            {currency}
            {totalSales.toFixed(2)}
          </p>
        </div>
        <div className="rounded-3xl border border-border-soft bg-surface-white p-5">
          <p className="flex items-center justify-between text-xs font-bold uppercase text-brand-muted">
            Completed Orders <ShoppingBag size={16} />
          </p>
          <p className="mt-2 text-2xl font-black text-brand-primary">{orderCount}</p>
        </div>
        <div className="rounded-3xl border border-border-soft bg-surface-white p-5">
          <p className="flex items-center justify-between text-xs font-bold uppercase text-brand-muted">
            Average Order Value <Award size={16} />
          </p>
          <p className="mt-2 text-2xl font-black text-brand-primary">
            {currency}
            {aov}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-3xl border border-border-soft bg-surface-white p-6 lg:col-span-2">
          <h2 className="mb-3 text-base font-black text-brand-primary">Revenue by Day</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ece8df" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="revenue" stroke="#d6ae75" fill="#d6ae75" fillOpacity={0.35} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-3xl border border-border-soft bg-surface-white p-6">
          <h2 className="mb-3 text-base font-black text-brand-primary">Category Share</h2>
          {categoryData.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-xs text-brand-muted">
              Complete orders to populate category chart.
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryData} dataKey="value" innerRadius={48} outerRadius={75}>
                    {categoryData.map((_, idx) => (
                      <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: "11px" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      <div className="rounded-3xl border border-border-soft bg-surface-white p-6">
        <h2 className="mb-3 text-base font-black text-brand-primary">Top Selling Items</h2>
        {popularItems.length === 0 ? (
          <p className="text-xs text-brand-muted">No completed order data yet.</p>
        ) : (
          <div className="space-y-2 text-xs">
            {popularItems.map((it, idx) => (
              <div key={it.name} className="flex items-center justify-between border-b border-border-soft py-2">
                <span className="font-bold">
                  #{idx + 1} {it.name}
                </span>
                <span>
                  {it.count} servings •{" "}
                  <strong>
                    {currency}
                    {it.revenue.toFixed(2)}
                  </strong>
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

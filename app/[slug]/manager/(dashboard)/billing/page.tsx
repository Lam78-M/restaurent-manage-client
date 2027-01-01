"use client";

import { useEffect, useState, useCallback } from "react";
import { Receipt, RefreshCw, Printer, CheckCircle2, Eye } from "lucide-react";
import toast from "react-hot-toast";
import { getManagerTenantApi } from "@/lib/api-config";
import { useRestaurant } from "@/lib/restaurant-context";

export default function TenantBillingPage() {
  const { slug, currency } = useRestaurant();
  const api = getManagerTenantApi(slug);

  const [billRequests, setBillRequests] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [activeInvoice, setActiveInvoice] = useState<any | null>(null);
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async (isSilent = false) => {
    try {
      const [reqRes, invRes] = await Promise.all([
        fetch(api.BILL_REQUESTS, { cache: "no-store" }),
        fetch(api.INVOICES, { cache: "no-store" }),
      ]);
      const reqData = await reqRes.json();
      const invData = await invRes.json();
      if (reqData.success) setBillRequests(reqData.data);
      if (invData.success) setInvoices(invData.data);
    } catch {
      if (!isSilent) toast.error("Could not load billing data.");
    } finally {
      setLoading(false);
    }
  }, [api.BILL_REQUESTS, api.INVOICES]);

  useEffect(() => {
    const t = window.setTimeout(() => void fetchAll(false), 0);
    const interval = window.setInterval(() => void fetchAll(true), 5000);
    return () => {
      window.clearTimeout(t);
      window.clearInterval(interval);
    };
  }, [fetchAll]);

  const generateInvoice = async (req: any) => {
    try {
      const res = await fetch(api.GENERATE_INVOICE, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: req.sessionId,
          tableNo: req.tableNo,
          guestId: req.guestId,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success("Official invoice generated!");
        setActiveInvoice(data.data);
        void fetchAll(true);
      } else {
        toast.error(data.message || "Failed to generate invoice.");
      }
    } catch {
      toast.error("Network error while generating invoice.");
    }
  };

  const confirmPayment = async () => {
    if (!activeInvoice) return;
    try {
      const res = await fetch(api.CONFIRM_PAYMENT(activeInvoice._id), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentMethod }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(data.message || "Payment confirmed!");
        setActiveInvoice({ ...activeInvoice, paymentStatus: "Paid", paymentMethod });
        void fetchAll(true);
      } else {
        toast.error(data.message || "Payment confirmation failed.");
      }
    } catch {
      toast.error("Network error while confirming payment.");
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-primary text-accent-gold">
            <Receipt size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-black text-brand-primary">Billing & Invoices</h1>
            <p className="text-xs text-brand-muted">
              Server-verified invoices using this restaurant&apos;s tax & currency settings.
            </p>
          </div>
        </div>
        <button
          onClick={() => void fetchAll()}
          className="flex items-center gap-1.5 rounded-xl border border-border-soft bg-surface-white px-3.5 py-2 text-xs font-bold text-brand-primary"
        >
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-black text-brand-primary">
          Bill Requests ({billRequests.filter((b) => b.status !== "Paid").length} Open)
        </h2>
        {loading ? (
          <p className="text-xs text-brand-muted">Loading...</p>
        ) : billRequests.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border-soft bg-surface-white py-10 text-center text-xs text-brand-muted">
            No bill requests yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {billRequests.map((req) => (
              <div key={req._id} className="rounded-3xl border border-border-soft bg-surface-white p-5 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="font-black text-brand-primary">Table {req.tableNo}</span>
                  <span className="rounded-full bg-surface-cream px-2.5 py-0.5 text-[10px] font-bold">
                    {req.status}
                  </span>
                </div>
                <p className="mt-2 text-sm font-black">
                  {currency}
                  {Number(req.grandTotal || 0).toFixed(2)}
                </p>
                <p className="text-[11px] text-brand-muted">
                  Subtotal {currency}
                  {Number(req.subtotal || 0).toFixed(2)} + Tax {req.taxRate ?? 5}%
                </p>
                <div className="mt-4">
                  {req.status === "Requested" || req.status === "Reviewing" ? (
                    <button
                      onClick={() => generateInvoice(req)}
                      className="w-full rounded-xl bg-brand-primary py-2 text-xs font-bold text-white"
                    >
                      Generate Official Invoice
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        const found = invoices.find((inv) => inv.sessionId === req.sessionId);
                        if (found) setActiveInvoice(found);
                      }}
                      className="flex w-full items-center justify-center gap-1 rounded-xl border border-border-soft bg-surface-cream py-2 text-xs font-bold text-brand-primary"
                    >
                      <Eye size={14} /> Open Invoice
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <h2 className="mb-3 text-lg font-black text-brand-primary">
          Invoices ({invoices.length})
        </h2>
        <div className="overflow-x-auto rounded-2xl border border-border-soft bg-surface-white">
          <table className="w-full min-w-[500px] text-left text-xs">
            <thead className="border-b border-border-soft bg-surface-cream font-bold text-brand-muted">
              <tr>
                <th className="p-3">Invoice #</th>
                <th className="p-3">Table</th>
                <th className="p-3">Total</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-soft">
              {invoices.map((inv) => (
                <tr key={inv._id}>
                  <td className="p-3 font-mono font-bold text-brand-primary">{inv.invoiceNo}</td>
                  <td className="p-3">Table {inv.tableNo}</td>
                  <td className="p-3 font-black">
                    {inv.currency || currency}
                    {Number(inv.grandTotal || 0).toFixed(2)}
                  </td>
                  <td className="p-3">{inv.paymentStatus}</td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => setActiveInvoice(inv)}
                      className="rounded-lg border border-border-soft px-3 py-1 font-bold"
                    >
                      Open
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {activeInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-surface-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-border-soft pb-3">
              <div>
                <p className="text-[10px] font-bold uppercase text-accent-hover">Official Invoice</p>
                <h3 className="text-lg font-black text-brand-primary">{activeInvoice.invoiceNo}</h3>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-1 rounded-xl border border-border-soft px-3 py-1.5 text-xs font-bold"
                >
                  <Printer size={13} /> Print
                </button>
                <button
                  onClick={() => setActiveInvoice(null)}
                  className="rounded-xl border border-border-soft px-2.5 py-1.5 text-xs"
                >
                  ✕
                </button>
              </div>
            </div>
            <div className="mt-4 text-xs text-brand-muted">
              <p className="font-bold text-text-main">{activeInvoice.restaurantName}</p>
              <p>{activeInvoice.restaurantAddress}</p>
              <p>{activeInvoice.restaurantPhone}</p>
            </div>
            <div className="mt-4 space-y-1 text-xs">
              {(activeInvoice.items || []).map((it: any, idx: number) => (
                <div key={idx} className="flex justify-between border-b border-border-soft py-1.5">
                  <span>{it.name} × {it.quantity}</span>
                  <span className="font-bold">
                    {activeInvoice.currency || currency}
                    {Number(it.totalAmount).toFixed(2)}
                  </span>
                </div>
              ))}
              <div className="flex justify-between pt-2 text-base font-black text-brand-primary">
                <span>Grand Total</span>
                <span>
                  {activeInvoice.currency || currency}
                  {Number(activeInvoice.grandTotal).toFixed(2)}
                </span>
              </div>
            </div>
            {activeInvoice.paymentStatus !== "Paid" ? (
              <div className="mt-5 space-y-3 border-t border-border-soft pt-4">
                <div className="grid grid-cols-3 gap-2">
                  {["Cash", "Card / POS", "Mobile Pay"].map((m) => (
                    <button
                      key={m}
                      onClick={() => setPaymentMethod(m)}
                      className={`rounded-xl border py-2 text-xs font-bold ${
                        paymentMethod === m
                          ? "bg-brand-primary text-white"
                          : "border-border-soft bg-surface-warm"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
                <button
                  onClick={confirmPayment}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-3 text-xs font-black text-white"
                >
                  <CheckCircle2 size={16} /> Confirm Paid & Free Table {activeInvoice.tableNo}
                </button>
              </div>
            ) : (
              <div className="mt-5 rounded-xl bg-emerald-50 p-3 text-center text-xs font-bold text-emerald-800">
                Settled via {activeInvoice.paymentMethod || "Cash"}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

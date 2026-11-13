"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  Receipt,
  FileText,
  DollarSign,
  CheckCircle2,
  Clock,
  Printer,
  CreditCard,
  Banknote,
  Smartphone,
  RefreshCw,
  Search,
  AlertCircle,
  Eye,
  CheckCircle,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { API_ROUTES } from "@/lib/api-config";

interface BillRequest {
  _id: string;
  tableNo: string;
  guestId: string;
  sessionId: string;
  itemCount: number;
  subtotal: number;
  taxAmount: number;
  grandTotal: number;
  status: "Requested" | "Reviewing" | "Bill Generated" | "Paid" | "Completed";
  requestedAt: string;
}

interface Invoice {
  _id: string;
  invoiceNo: string;
  restaurantName: string;
  restaurantAddress: string;
  restaurantPhone: string;
  tableNo: string;
  guestId: string;
  sessionId: string;
  items: Array<{
    name: string;
    quantity: number;
    unitPrice: number;
    totalAmount: number;
  }>;
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  grandTotal: number;
  paymentStatus: "Unpaid" | "Paid";
  paymentMethod?: string;
  createdAt: string;
  paidAt?: string;
}

function BillingContent() {
  const searchParams = useSearchParams();
  const initialTableFilter = searchParams.get("tableNo") || "All";

  const [billRequests, setBillRequests] = useState<BillRequest[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Active viewing/paying invoice modal
  const [activeInvoice, setActiveInvoice] = useState<Invoice | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<string>("Cash");
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const fetchBillingData = useCallback(async (isSilent = false) => {
    try {
      if (!isSilent) setIsRefreshing(true);

      const [reqRes, invRes] = await Promise.all([
        fetch(API_ROUTES.BILL_REQUESTS, { cache: "no-store" }),
        fetch(API_ROUTES.INVOICES, { cache: "no-store" }),
      ]);

      const reqData = await reqRes.json();
      const invData = await invRes.json();

      if (reqData.success && Array.isArray(reqData.data)) {
        setBillRequests(reqData.data);
      }
      if (invData.success && Array.isArray(invData.data)) {
        setInvoices(invData.data);
      }
    } catch (err) {
      console.error("Error fetching billing data:", err);
      if (!isSilent) toast.error("Could not load billing requests.");
    } finally {
      if (!isSilent) {
        setLoading(false);
        setIsRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    void fetchBillingData();
  }, [fetchBillingData]);

  // Polling for live billing requests every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      void fetchBillingData(true);
    }, 5000);
    return () => clearInterval(interval);
  }, [fetchBillingData]);

  // Handle Mark Reviewing
  const handleMarkReviewing = async (reqId: string) => {
    try {
      const res = await fetch(API_ROUTES.BILL_REQUEST_STATUS(reqId), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Reviewing" }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setBillRequests((prev) =>
          prev.map((r) => (r._id === reqId ? { ...r, status: "Reviewing" } : r))
        );
        toast.success("Bill marked under review.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error updating bill request status.");
    }
  };

  // Generate Backend Invoice
  const handleGenerateInvoice = async (request: BillRequest) => {
    try {
      setIsGenerating(true);

      const res = await fetch(API_ROUTES.GENERATE_INVOICE, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: request.sessionId,
          tableNo: request.tableNo,
          guestId: request.guestId,
        }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        toast.success("Official invoice generated!");
        setActiveInvoice(data.data);
        await fetchBillingData(true);
      } else {
        toast.error(data.message || "Failed to generate invoice.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error generating invoice.");
    } finally {
      setIsGenerating(false);
    }
  };

  // Confirm Manual Payment
  const handleConfirmPayment = async () => {
    if (!activeInvoice) return;

    try {
      setIsProcessingPayment(true);

      const res = await fetch(API_ROUTES.CONFIRM_PAYMENT(activeInvoice._id), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentMethod }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        toast.success(data.message || "Payment confirmed! Session closed.");
        setActiveInvoice({
          ...activeInvoice,
          paymentStatus: "Paid",
          paymentMethod,
          paidAt: new Date().toISOString(),
        });
        await fetchBillingData(true);
      } else {
        toast.error(data.message || "Failed to confirm payment.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error confirming payment.");
    } finally {
      setIsProcessingPayment(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-warm p-4 md:p-8 text-text-main">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-primary text-accent-gold">
              <Receipt size={26} />
            </div>
            <div>
              <h1 className="text-2xl font-black text-brand-primary md:text-3xl">
                Billing & Invoice Management 🧾
              </h1>
              <p className="mt-0.5 text-xs text-brand-muted">
                Receive customer bill requests, generate verified invoices, and confirm manual payments.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => void fetchBillingData(false)}
              disabled={isRefreshing}
              className="flex items-center gap-1.5 rounded-xl border border-border-soft bg-surface-white px-3.5 py-2 text-xs font-bold text-brand-primary shadow-xs hover:bg-surface-cream"
            >
              <RefreshCw size={14} className={isRefreshing ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>
        </div>

        {/* Section 1: Active Incoming Customer Bill Requests */}
        <div className="mb-10">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-black text-brand-primary">
                Live Customer Bill Requests ({billRequests.filter((b) => b.status !== "Paid").length})
              </h2>
              <p className="text-xs text-brand-muted">
                Customers at dining tables requesting invoice and settlement.
              </p>
            </div>
          </div>

          {loading ? (
            <div className="py-12 text-center text-xs text-brand-muted">Loading bill requests...</div>
          ) : billRequests.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border-soft bg-surface-white py-12 text-center text-brand-muted">
              <Receipt size={36} className="mx-auto mb-2 opacity-30" />
              <p className="text-sm font-semibold">No active bill requests.</p>
              <p className="text-xs">When customers tap &ldquo;Request Bill&rdquo;, requests will appear here instantly.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {billRequests.map((req) => {
                const isPaid = req.status === "Paid";
                const isGenerated = req.status === "Bill Generated";
                const isReviewing = req.status === "Reviewing";

                return (
                  <div
                    key={req._id}
                    className={`flex flex-col justify-between rounded-3xl border p-5 shadow-xs transition ${
                      isPaid
                        ? "border-emerald-200 bg-emerald-50/50 opacity-80"
                        : isGenerated
                        ? "border-accent-gold/50 bg-surface-cream"
                        : "border-border-soft bg-surface-white hover:shadow-md"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between border-b border-border-soft pb-3">
                        <div className="flex items-center gap-2">
                          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-primary text-xs font-black text-accent-gold">
                            T{req.tableNo}
                          </span>
                          <div>
                            <h3 className="text-sm font-black text-brand-primary">
                              Table {req.tableNo}
                            </h3>
                            <p className="text-[10px] font-mono text-brand-muted">
                              {req.guestId}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                            isPaid
                              ? "bg-emerald-100 text-emerald-800"
                              : isGenerated
                              ? "bg-blue-100 text-blue-800"
                              : isReviewing
                              ? "bg-purple-100 text-purple-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {req.status}
                        </span>
                      </div>

                      <div className="mt-4 space-y-1 text-xs">
                        <div className="flex justify-between text-brand-muted">
                          <span>Items Count:</span>
                          <span className="font-bold text-text-main">{req.itemCount} items</span>
                        </div>
                        <div className="flex justify-between text-brand-muted">
                          <span>Subtotal:</span>
                          <span className="font-bold text-text-main">৳{req.subtotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-brand-muted">
                          <span>VAT (5%):</span>
                          <span className="font-bold text-text-main">৳{req.taxAmount.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between border-t border-dashed border-border-soft pt-1.5 text-sm font-black text-brand-primary">
                          <span>Grand Total:</span>
                          <span className="text-base">৳{req.grandTotal.toFixed(2)}</span>
                        </div>
                        <p className="text-[10px] text-brand-muted pt-1">
                          Requested: {new Date(req.requestedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="mt-5 border-t border-border-soft pt-3">
                      {req.status === "Requested" && (
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            onClick={() => handleMarkReviewing(req._id)}
                            className="rounded-xl border border-border-soft bg-surface-white py-2 text-xs font-bold text-brand-muted hover:bg-surface-cream"
                          >
                            Review
                          </button>
                          <button
                            onClick={() => handleGenerateInvoice(req)}
                            disabled={isGenerating}
                            className="rounded-xl bg-brand-primary py-2 text-xs font-bold text-white hover:bg-accent-hover"
                          >
                            Generate Invoice
                          </button>
                        </div>
                      )}

                      {req.status === "Reviewing" && (
                        <button
                          onClick={() => handleGenerateInvoice(req)}
                          disabled={isGenerating}
                          className="w-full rounded-xl bg-brand-primary py-2.5 text-xs font-bold text-white hover:bg-accent-hover"
                        >
                          Generate Official Invoice
                        </button>
                      )}

                      {(req.status === "Bill Generated" || req.status === "Paid") && (
                        <button
                          onClick={async () => {
                            const found = invoices.find((inv) => inv.sessionId === req.sessionId);
                            if (found) {
                              setActiveInvoice(found);
                            } else {
                              const res = await fetch(API_ROUTES.INVOICE_BY_SESSION(req.sessionId));
                              const data = await res.json();
                              if (data.success) setActiveInvoice(data.data);
                            }
                          }}
                          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-accent-gold/40 bg-surface-white py-2 text-xs font-bold text-brand-primary hover:bg-surface-cream"
                        >
                          <Eye size={14} /> View Invoice & Settle
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Section 2: Invoices Archive */}
        <div>
          <div className="mb-4">
            <h2 className="text-lg font-black text-brand-primary">
              All Generated Invoices ({invoices.length})
            </h2>
            <p className="text-xs text-brand-muted">
              Complete historical record of issued invoices and payment statuses.
            </p>
          </div>

          {invoices.length === 0 ? (
            <div className="rounded-2xl border border-border-soft bg-surface-white py-8 text-center text-xs text-brand-muted">
              No invoices generated yet.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-border-soft bg-surface-white shadow-xs">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border-soft bg-surface-cream text-brand-muted font-bold">
                  <tr>
                    <th className="p-3.5">Invoice #</th>
                    <th className="p-3.5">Table</th>
                    <th className="p-3.5">Session / Guest</th>
                    <th className="p-3.5">Items</th>
                    <th className="p-3.5">Total Amount</th>
                    <th className="p-3.5">Payment</th>
                    <th className="p-3.5">Created At</th>
                    <th className="p-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-soft">
                  {invoices.map((inv) => (
                    <tr key={inv._id} className="hover:bg-surface-warm/50 transition">
                      <td className="p-3.5 font-bold font-mono text-brand-primary">
                        {inv.invoiceNo}
                      </td>
                      <td className="p-3.5 font-bold">Table {inv.tableNo}</td>
                      <td className="p-3.5 font-mono text-brand-muted">
                        {inv.guestId}
                      </td>
                      <td className="p-3.5">{inv.items.length} items</td>
                      <td className="p-3.5 font-black text-brand-primary">
                        ৳{inv.grandTotal.toFixed(2)}
                      </td>
                      <td className="p-3.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                            inv.paymentStatus === "Paid"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {inv.paymentStatus} {inv.paymentMethod ? `(${inv.paymentMethod})` : ""}
                        </span>
                      </td>
                      <td className="p-3.5 text-brand-muted">
                        {new Date(inv.createdAt).toLocaleDateString()}{" "}
                        {new Date(inv.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="p-3.5 text-right">
                        <button
                          onClick={() => setActiveInvoice(inv)}
                          className="rounded-lg border border-border-soft bg-surface-warm px-3 py-1.5 text-xs font-bold text-brand-primary hover:bg-surface-cream"
                        >
                          Open Invoice
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Invoice Modal for Review, Print & Payment Confirmation */}
        <AnimatePresence>
          {activeInvoice && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0, y: 15 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.95, opacity: 0, y: 15 }}
                className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-surface-white p-6 shadow-2xl"
              >
                {/* Modal Header */}
                <div className="flex items-center justify-between border-b border-border-soft pb-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-accent-hover">
                      Restaurant Invoice
                    </span>
                    <h3 className="text-xl font-black text-brand-primary">
                      {activeInvoice.invoiceNo}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => window.print()}
                      className="flex items-center gap-1.5 rounded-xl border border-border-soft bg-surface-cream px-3 py-1.5 text-xs font-bold text-brand-primary hover:bg-border-soft"
                    >
                      <Printer size={14} /> Print
                    </button>
                    <button
                      onClick={() => setActiveInvoice(null)}
                      className="rounded-xl border border-border-soft p-1.5 text-brand-muted hover:bg-surface-cream"
                    >
                      ✕
                    </button>
                  </div>
                </div>

                {/* Restaurant & Dining Info */}
                <div className="mt-4 grid grid-cols-2 gap-4 text-xs text-brand-muted">
                  <div>
                    <p className="font-bold text-base text-text-main">{activeInvoice.restaurantName}</p>
                    <p>{activeInvoice.restaurantAddress}</p>
                    <p>{activeInvoice.restaurantPhone}</p>
                  </div>
                  <div className="text-right">
                    <p>
                      Dining Table: <strong className="text-text-main text-sm">Table {activeInvoice.tableNo}</strong>
                    </p>
                    <p>
                      Session: <span className="font-mono">{activeInvoice.sessionId}</span>
                    </p>
                    <p>
                      Guest: <span className="font-mono">{activeInvoice.guestId}</span>
                    </p>
                    <p>Date: {new Date(activeInvoice.createdAt).toLocaleString()}</p>
                  </div>
                </div>

                {/* Items Table */}
                <div className="mt-5 overflow-hidden rounded-2xl border border-border-soft">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-surface-cream text-brand-muted font-bold">
                      <tr>
                        <th className="p-3">Item Description</th>
                        <th className="p-3 text-center">Qty</th>
                        <th className="p-3 text-right">Unit Price</th>
                        <th className="p-3 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-soft">
                      {activeInvoice.items.map((item, idx) => (
                        <tr key={idx}>
                          <td className="p-3 font-bold text-text-main">{item.name}</td>
                          <td className="p-3 text-center">{item.quantity}</td>
                          <td className="p-3 text-right">৳{item.unitPrice.toFixed(2)}</td>
                          <td className="p-3 text-right font-black text-brand-primary">
                            ৳{item.totalAmount.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Calculations */}
                <div className="mt-4 space-y-2 border-t border-border-soft pt-3 text-xs text-right">
                  <div className="flex justify-between text-brand-muted">
                    <span>Subtotal:</span>
                    <span className="font-bold text-text-main">৳{activeInvoice.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-brand-muted">
                    <span>VAT / Taxes (5%):</span>
                    <span className="font-bold text-text-main">৳{activeInvoice.taxAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between border-t border-dashed border-border-soft pt-2 text-base font-black text-brand-primary">
                    <span>Payable Grand Total:</span>
                    <span className="text-2xl text-accent-hover">৳{activeInvoice.grandTotal.toFixed(2)}</span>
                  </div>
                </div>

                {/* Payment Section */}
                <div className="mt-6 rounded-2xl border border-border-soft bg-surface-cream/50 p-4">
                  {activeInvoice.paymentStatus === "Paid" ? (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-emerald-800">
                        <CheckCircle size={20} />
                        <div>
                          <p className="text-xs font-black">
                            Paid via {activeInvoice.paymentMethod || "Cash"}
                          </p>
                          <p className="text-[10px] text-emerald-700">
                            Settled on {activeInvoice.paidAt ? new Date(activeInvoice.paidAt).toLocaleString() : "Confirmed"}
                          </p>
                        </div>
                      </div>
                      <span className="rounded-full bg-emerald-200 px-3 py-1 text-xs font-black text-emerald-900">
                        SETTLED & CLOSED
                      </span>
                    </div>
                  ) : (
                    <div>
                      <p className="mb-2 text-xs font-bold text-brand-primary">
                        Confirm Manual Payment Received:
                      </p>

                      <div className="grid grid-cols-3 gap-2 mb-3">
                        {[
                          { label: "Cash", icon: Banknote },
                          { label: "Card / POS", icon: CreditCard },
                          { label: "Mobile Pay", icon: Smartphone },
                        ].map((m) => {
                          const Icon = m.icon;
                          return (
                            <button
                              key={m.label}
                              type="button"
                              onClick={() => setPaymentMethod(m.label)}
                              className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold transition ${
                                paymentMethod === m.label
                                  ? "border-accent-gold bg-brand-primary text-white"
                                  : "border-border-soft bg-surface-white text-brand-muted hover:bg-surface-cream"
                              }`}
                            >
                              <Icon size={14} />
                              {m.label}
                            </button>
                          );
                        })}
                      </div>

                      <button
                        onClick={handleConfirmPayment}
                        disabled={isProcessingPayment}
                        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-3.5 text-xs font-black text-white shadow-lg shadow-emerald-600/10 hover:bg-emerald-700 disabled:opacity-60 transition"
                      >
                        <CheckCircle2 size={16} />
                        {isProcessingPayment
                          ? "Processing Settlement..."
                          : `Confirm Received ৳${activeInvoice.grandTotal.toFixed(2)} & Free Table ${activeInvoice.tableNo}`}
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function ManagerBillingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-surface-warm p-8 text-center text-xs font-semibold text-brand-muted">
          Loading billing workspace...
        </div>
      }
    >
      <BillingContent />
    </Suspense>
  );
}


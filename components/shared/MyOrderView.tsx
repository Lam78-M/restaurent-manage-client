"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Utensils,
  Trash2,
  ArrowLeft,
  ShoppingBag,
  Receipt,
  CheckCircle2,
  Clock,
  Sparkles,
  ChefHat,
  CheckCircle,
  FileText,
  Printer,
  RefreshCw,
  XCircle,
  Plus,
  Minus,
  SendHorizontal,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import {
  getGuestSessionData,
  startNewSession,
  type GuestSessionInfo,
} from "@/lib/guest-session";
import { getPublicTenantApi } from "@/lib/api-config";
import { useCart } from "@/lib/cart-context";
import { useRestaurant } from "@/lib/restaurant-context";
import { buildTenantPath } from "@/lib/theme";

interface ConfirmedOrderItem {
  _id: string;
  orderNumber?: string;
  itemId: string;
  name: string;
  price: number;
  quantity: number;
  totalAmount: number;
  imageUrl?: string;
  status: string;
  rejectionReason?: string;
  paymentStatus?: string;
  createdAt?: string;
}

interface BillRequestInfo {
  _id: string;
  status: "Requested" | "Reviewing" | "Bill Generated" | "Paid" | "Completed";
  requestedAt: string;
  grandTotal: number;
}

interface InvoiceInfo {
  _id: string;
  invoiceNo: string;
  restaurantName: string;
  restaurantAddress: string;
  restaurantPhone: string;
  currency?: string;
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
  serviceChargeRate?: number;
  serviceChargeAmount?: number;
  grandTotal: number;
  paymentStatus: "Unpaid" | "Paid";
  paymentMethod?: string;
  createdAt: string;
  paidAt?: string;
}

export default function MyOrderView() {
  const { restaurant, slug, currency, vatRate, serviceChargeRate } = useRestaurant();
  const api = getPublicTenantApi(slug);
  const menuPath = buildTenantPath(slug, "/menu");
  const homePath = buildTenantPath(slug);

  const { cartItems, removeFromCart, updateQuantity, clearCart, cartTotal, itemCount } =
    useCart();
  const [session, setSession] = useState<GuestSessionInfo | null>(null);
  const [orders, setOrders] = useState<ConfirmedOrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [billRequest, setBillRequest] = useState<BillRequestInfo | null>(null);
  const [invoice, setInvoice] = useState<InvoiceInfo | null>(null);
  const [isRequestingBill, setIsRequestingBill] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setSession(getGuestSessionData(slug));
    }, 0);
    return () => window.clearTimeout(t);
  }, [slug]);

  const loadOrderData = useCallback(
    async (isSilent = false) => {
      const sessionData = getGuestSessionData(slug);
      if (!sessionData?.guestId) {
        if (!isSilent) {
          setFetchError("Guest session not found. Please scan the QR code at your table.");
          setLoading(false);
        }
        return;
      }

      try {
        if (!isSilent) setIsRefreshing(true);

        const orderQuery = sessionData.sessionId
          ? `sessionId=${encodeURIComponent(sessionData.sessionId)}`
          : `guestId=${encodeURIComponent(sessionData.guestId)}`;

        const res = await fetch(`${api.ORDERS}?${orderQuery}`, { cache: "no-store" });
        const data = await res.json();

        if (res.ok && data.success && Array.isArray(data.data)) {
          setOrders(data.data);
          setFetchError(null);
        } else {
          throw new Error(data.message || "Failed to load orders.");
        }

        try {
          const billRes = await fetch(
            `${api.ACTIVE_BILL_REQUEST}?sessionId=${encodeURIComponent(sessionData.sessionId)}`,
            { cache: "no-store" }
          );
          const billData = await billRes.json();
          if (billRes.ok && billData.success && billData.data) {
            setBillRequest(billData.data);
            if (
              ["Bill Generated", "Paid", "Completed"].includes(billData.data.status)
            ) {
              const invRes = await fetch(
                api.INVOICE_BY_SESSION(sessionData.sessionId),
                { cache: "no-store" }
              );
              const invData = await invRes.json();
              if (invRes.ok && invData.success && invData.data) {
                setInvoice(invData.data);
              }
            }
          }
        } catch {
          // silently ignore idle bill state
        }
      } catch (err) {
        if (!isSilent) {
          setFetchError(
            err instanceof Error ? err.message : "Could not connect to restaurant server."
          );
        }
      } finally {
        if (!isSilent) {
          setLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    [slug, api.ORDERS, api.ACTIVE_BILL_REQUEST, api]
  );

  useEffect(() => {
    const t = window.setTimeout(() => void loadOrderData(false), 0);
    const interval = window.setInterval(() => void loadOrderData(true), 4000);
    return () => {
      window.clearTimeout(t);
      window.clearInterval(interval);
    };
  }, [loadOrderData]);

  const handleConfirmNow = async () => {
    if (isSubmittingOrder) return;
    if (cartItems.length === 0) {
      toast.error("Your order list is empty. Add items from the menu first.");
      return;
    }

    const sessionData = getGuestSessionData(slug);
    try {
      setIsSubmittingOrder(true);
      const res = await fetch(api.ORDERS, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guestId: sessionData.guestId,
          tableNo: sessionData.tableNo,
          sessionId: sessionData.sessionId,
          items: cartItems.map((item) => ({
            itemId: item.itemId,
            quantity: item.quantity,
            specialInstructions: item.specialInstructions || "",
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to submit order.");
      }
      clearCart();
      toast.success(`Order sent to ${restaurant.name} kitchen!`);
      await loadOrderData(false);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to submit order. Your items stay saved."
      );
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  const handleDeleteOrder = async (item: ConfirmedOrderItem) => {
    const sessionData = getGuestSessionData(slug);
    if (item.status !== "Pending") {
      toast.error(`Cannot cancel ${item.name} because it is already ${item.status.toLowerCase()}.`);
      return;
    }
    try {
      const res = await fetch(
        `${api.ORDER_BY_ID(item._id)}?guestId=${encodeURIComponent(sessionData.guestId)}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (res.ok && data.success) {
        setOrders((prev) => prev.filter((o) => o._id !== item._id));
        toast.success(`Cancelled ${item.name}.`);
      } else {
        throw new Error(data.message || "Failed to remove item.");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not cancel item.");
    }
  };

  const handleRequestBill = async () => {
    const sessionData = getGuestSessionData(slug);
    if (orders.length === 0) {
      toast.error("You have no confirmed orders to bill.");
      return;
    }
    try {
      setIsRequestingBill(true);
      const res = await fetch(api.BILL_REQUESTS, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guestId: sessionData.guestId,
          tableNo: sessionData.tableNo,
          sessionId: sessionData.sessionId,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setBillRequest(data.data);
        toast.success(
          data.isDuplicate
            ? "Bill request is already in progress."
            : "Bill request submitted to manager!"
        );
      } else {
        throw new Error(data.message || "Failed to submit bill request.");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error submitting bill request.");
    } finally {
      setIsRequestingBill(false);
    }
  };

  const activeOrders = orders.filter((o) => o.status !== "Rejected");
  const subtotal = activeOrders.reduce((acc, item) => acc + item.totalAmount, 0);
  const vatTax = (subtotal * vatRate) / 100;
  const serviceFee = (subtotal * serviceChargeRate) / 100;
  const grandTotal = subtotal + vatTax + serviceFee;

  const getStatusBadge = (status: string) => {
    const classes: Record<string, string> = {
      Pending: "border-amber-300 bg-amber-50 text-amber-700",
      Confirmed: "border-blue-300 bg-blue-50 text-blue-700",
      Preparing: "border-purple-300 bg-purple-50 text-purple-700",
      Cooking: "border-purple-300 bg-purple-50 text-purple-700",
      Ready: "border-teal-300 bg-teal-50 text-teal-700",
      Served: "border-emerald-300 bg-emerald-50 text-emerald-700",
      Completed: "border-green-300 bg-green-100 text-green-800",
      Rejected: "border-rose-300 bg-rose-50 text-rose-700",
    };
    const Icon =
      status === "Preparing" || status === "Cooking"
        ? ChefHat
        : status === "Ready"
        ? Sparkles
        : status === "Rejected"
        ? XCircle
        : status === "Pending"
        ? Clock
        : status === "Served"
        ? CheckCircle
        : CheckCircle2;
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold ${
          classes[status] || "border-gray-300 bg-gray-50 text-gray-700"
        }`}
      >
        <Icon size={12} /> {status}
      </span>
    );
  };

  const hasAnyItems = cartItems.length > 0 || orders.length > 0;

  return (
    <div className="min-h-screen bg-surface-warm px-4 py-6 text-text-main md:px-8 md:py-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={menuPath}
              className="flex items-center gap-2 rounded-xl border border-border-soft bg-surface-white px-3.5 py-2 text-xs font-bold text-brand-muted transition hover:bg-surface-cream"
            >
              <ArrowLeft size={16} /> Back to Menu
            </Link>
            {session && (
              <span className="rounded-xl border border-border-soft bg-surface-white px-3 py-2 text-xs font-bold text-brand-primary">
                Table {session.tableNo} • {session.guestId}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => void loadOrderData(false)}
              disabled={isRefreshing}
              className="flex items-center gap-1.5 rounded-xl border border-border-soft bg-surface-white px-3 py-2 text-xs font-bold text-brand-muted hover:bg-surface-cream"
            >
              <RefreshCw size={14} className={isRefreshing ? "animate-spin" : ""} /> Live Sync
            </button>
            <div className="flex items-center gap-2">
              <Receipt className="text-brand-primary" size={22} />
              <h1 className="text-xl font-black text-brand-primary md:text-2xl">My Orders & Bill</h1>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="py-24 text-center text-sm font-medium text-brand-muted">
            <RefreshCw size={24} className="mx-auto mb-3 animate-spin text-brand-primary" />
            Loading your orders...
          </div>
        ) : fetchError && !hasAnyItems ? (
          <div className="rounded-3xl border border-dashed border-border-soft bg-surface-white py-20 text-center">
            <ShoppingBag size={48} className="mx-auto text-brand-muted/40" />
            <h2 className="mt-4 text-base font-bold">Could Not Load Your Orders</h2>
            <p className="mt-1 text-xs text-brand-muted">{fetchError}</p>
            <Link
              href={menuPath}
              className="mt-6 inline-flex rounded-2xl bg-brand-primary px-6 py-3 text-xs font-bold text-white"
            >
              Return to Menu
            </Link>
          </div>
        ) : !hasAnyItems ? (
          <div className="rounded-3xl border border-dashed border-border-soft bg-surface-white py-20 text-center">
            <ShoppingBag size={48} className="mx-auto text-brand-muted/40" />
            <h2 className="mt-4 text-base font-bold">No Orders Placed Yet!</h2>
            <p className="mt-1 text-xs text-brand-muted">
              Select items from {restaurant.name}&apos;s menu to place your order.
            </p>
            <Link
              href={menuPath}
              className="mt-6 inline-flex rounded-2xl bg-brand-primary px-6 py-3 text-xs font-bold text-white"
            >
              Browse Menu
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              {cartItems.length > 0 && (
                <div className="rounded-3xl border-2 border-accent-gold/40 bg-surface-white p-5 shadow-md">
                  <div className="flex items-center justify-between border-b border-border-soft pb-3">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent-gold text-xs font-black text-brand-primary">
                        {itemCount}
                      </span>
                      <h2 className="text-base font-black text-brand-primary">
                        Review Your Order
                      </h2>
                    </div>
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                      Ready to Confirm
                    </span>
                  </div>

                  <div className="mt-4 space-y-3">
                    <AnimatePresence>
                      {cartItems.map((item) => (
                        <motion.div
                          key={item.id}
                          layout
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          className="flex flex-col gap-2 rounded-2xl border border-border-soft bg-surface-warm p-3.5 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="flex items-center gap-3">
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-surface-cream text-brand-muted">
                              {item.imageUrl ? (
                                <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
                              ) : (
                                <Utensils size={20} />
                              )}
                            </div>
                            <div>
                              <h3 className="text-sm font-bold">{item.name}</h3>
                              <p className="text-xs text-brand-muted">
                                {currency}
                                {item.price} each
                              </p>
                              {item.specialInstructions && (
                                <p className="text-[11px] italic text-brand-muted">
                                  &quot;{item.specialInstructions}&quot;
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-2 rounded-xl border border-border-soft bg-surface-white px-2 py-1">
                              <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="p-1">
                                <Minus size={13} />
                              </button>
                              <span className="min-w-5 text-center text-xs font-bold">{item.quantity}</span>
                              <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-1">
                                <Plus size={13} />
                              </button>
                            </div>
                            <span className="text-sm font-black text-brand-primary">
                              {currency}
                              {item.totalAmount.toFixed(2)}
                            </span>
                            <button onClick={() => removeFromCart(item.id)} className="p-1.5 text-rose-500">
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>

                  <button
                    onClick={handleConfirmNow}
                    disabled={isSubmittingOrder}
                    className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-brand-primary py-3.5 text-sm font-bold text-white shadow-xl hover:bg-accent-hover disabled:opacity-60"
                  >
                    {isSubmittingOrder ? (
                      <>
                        <RefreshCw size={17} className="animate-spin" /> Submitting...
                      </>
                    ) : (
                      <>
                        <SendHorizontal size={17} /> Confirm Now • {currency}
                        {cartTotal.toFixed(2)}
                      </>
                    )}
                  </button>
                </div>
              )}

              {orders.length > 0 && (
                <div className="space-y-3">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-brand-muted">
                    Placed Orders ({orders.length})
                  </h2>
                  {orders.map((item) => (
                    <div
                      key={item._id}
                      className="rounded-2xl border border-border-soft bg-surface-white p-4 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-sm font-bold">{item.name}</h3>
                          <p className="text-xs text-brand-muted">
                            {item.orderNumber} • Qty: {item.quantity} × {currency}
                            {item.price}
                          </p>
                          {item.rejectionReason && (
                            <p className="mt-1 rounded-lg bg-rose-50 p-1.5 text-[11px] text-rose-700">
                              Reason: {item.rejectionReason}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-base font-black text-brand-primary">
                            {currency}
                            {item.totalAmount}
                          </span>
                          {item.status === "Pending" && (
                            <button onClick={() => handleDeleteOrder(item)} className="p-1.5 text-rose-500">
                              <Trash2 size={15} />
                            </button>
                          )}
                        </div>
                      </div>
                      <div className="mt-3 flex items-center justify-between border-t border-border-soft pt-2.5">
                        <span className="text-[11px] font-semibold text-brand-muted">Status:</span>
                        {getStatusBadge(item.status)}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {invoice && (
                <div className="rounded-3xl border-2 border-accent-gold/40 bg-surface-white p-6 shadow-md print:border-none">
                  <div className="flex items-center justify-between border-b border-border-soft pb-4">
                    <div>
                      <span className="flex items-center gap-1.5 text-xs font-bold uppercase text-accent-hover">
                        <FileText size={16} /> Official Invoice
                      </span>
                      <h2 className="text-lg font-black text-brand-primary">{invoice.invoiceNo}</h2>
                    </div>
                    <button
                      onClick={() => window.print()}
                      className="flex items-center gap-1.5 rounded-xl border border-border-soft bg-surface-cream px-3 py-1.5 text-xs font-bold text-brand-primary"
                    >
                      <Printer size={14} /> Print
                    </button>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-brand-muted">
                    <div>
                      <p className="font-bold text-text-main">{invoice.restaurantName}</p>
                      <p>{invoice.restaurantAddress}</p>
                      <p>{invoice.restaurantPhone}</p>
                    </div>
                    <div className="text-right">
                      <p>Table {invoice.tableNo}</p>
                      <p className="font-mono">{invoice.sessionId}</p>
                    </div>
                  </div>
                  <div className="mt-4 space-y-1 text-xs">
                    {invoice.items.map((it, idx) => (
                      <div key={idx} className="flex justify-between border-b border-border-soft/60 py-1.5">
                        <span>{it.name} × {it.quantity}</span>
                        <span className="font-bold">
                          {invoice.currency || currency}
                          {it.totalAmount.toFixed(2)}
                        </span>
                      </div>
                    ))}
                    <div className="flex justify-between pt-2 text-base font-black text-brand-primary">
                      <span>Total</span>
                      <span>
                        {invoice.currency || currency}
                        {invoice.grandTotal.toFixed(2)}
                      </span>
                    </div>
                  </div>
                  {invoice.paymentStatus === "Paid" && (
                    <div className="mt-4 rounded-2xl bg-emerald-50 p-4 text-center">
                      <p className="font-bold text-emerald-800">
                        Paid via {invoice.paymentMethod || "Cash"} — Thank you!
                      </p>
                      <button
                        onClick={() => {
                          startNewSession(slug, session?.tableNo);
                          window.location.href = homePath;
                        }}
                        className="mt-3 rounded-xl bg-brand-primary px-4 py-2 text-xs font-bold text-white"
                      >
                        Start New Session
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div>
              {orders.length > 0 && (
                <div className="rounded-3xl border border-border-soft bg-surface-white p-6 shadow-md">
                  <h2 className="border-b border-border-soft pb-3 text-base font-bold">
                    Bill Summary
                  </h2>
                  <div className="mt-4 space-y-2.5 text-xs">
                    <div className="flex justify-between text-brand-muted">
                      <span>Subtotal</span>
                      <span className="font-bold text-text-main">
                        {currency}
                        {subtotal.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between text-brand-muted">
                      <span>VAT ({vatRate}%)</span>
                      <span className="font-bold text-text-main">
                        {currency}
                        {vatTax.toFixed(2)}
                      </span>
                    </div>
                    {serviceChargeRate > 0 && (
                      <div className="flex justify-between text-brand-muted">
                        <span>Service Charge ({serviceChargeRate}%)</span>
                        <span className="font-bold text-text-main">
                          {currency}
                          {serviceFee.toFixed(2)}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between border-t border-dashed border-border-soft pt-3 text-base font-black text-brand-primary">
                      <span>Grand Total</span>
                      <span>
                        {currency}
                        {grandTotal.toFixed(2)}
                      </span>
                    </div>
                  </div>
                  {invoice?.paymentStatus !== "Paid" && (
                    <button
                      onClick={handleRequestBill}
                      disabled={
                        isRequestingBill ||
                        billRequest?.status === "Requested" ||
                        billRequest?.status === "Reviewing"
                      }
                      className="mt-5 w-full cursor-pointer rounded-2xl bg-emerald-600 py-3.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                    >
                      {isRequestingBill
                        ? "Submitting..."
                        : billRequest
                        ? `Bill Status: ${billRequest.status}`
                        : "Request Bill / Pay Now"}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

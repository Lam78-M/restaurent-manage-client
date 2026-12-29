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
import { API_ROUTES } from "@/lib/api-config";
import { useCart } from "@/lib/cart-context";

interface ConfirmedOrderItem {
  _id: string;
  orderNumber?: string;
  itemId: string;
  name: string;
  price: number;
  quantity: number;
  totalAmount: number;
  imageUrl?: string;
  status: "Pending" | "Confirmed" | "Preparing" | "Cooking" | "Ready" | "Served" | "Completed" | "Rejected" | string;
  rejectionReason?: string;
  paymentStatus?: string;
  createdAt?: string;
  updatedAt?: string;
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

export default function MyOrdersPage() {
  const { cartItems, removeFromCart, updateQuantity, clearCart, cartTotal, itemCount } = useCart();
  const [session, setSession] = useState<GuestSessionInfo | null>(null);
  const [orders, setOrders] = useState<ConfirmedOrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Submitting order state (to prevent accidental duplicate submissions)
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);

  // Billing state
  const [billRequest, setBillRequest] = useState<BillRequestInfo | null>(null);
  const [invoice, setInvoice] = useState<InvoiceInfo | null>(null);
  const [isRequestingBill, setIsRequestingBill] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Initialize session data on mount
  useEffect(() => {
    const sessionData = getGuestSessionData();
    setSession(sessionData);
  }, []);

  // Fetch orders and active billing status
  const loadOrderData = useCallback(async (isSilent = false) => {
    const sessionData = getGuestSessionData();
    if (!sessionData?.guestId) {
      if (!isSilent) {
        setFetchError("Guest session not found. Please scan the QR code at your table.");
        setLoading(false);
      }
      return;
    }

    try {
      if (!isSilent) setIsRefreshing(true);

      // 1. Fetch Orders for this session / guest
      const orderQuery = sessionData.sessionId
        ? `sessionId=${encodeURIComponent(sessionData.sessionId)}`
        : `guestId=${encodeURIComponent(sessionData.guestId)}`;

      const res = await fetch(`${API_ROUTES.CONFIRMED_ITEMS}?${orderQuery}`, {
        cache: "no-store",
      });
      const data = await res.json();

      if (res.ok && data.success && Array.isArray(data.data)) {
        setOrders(data.data);
        setFetchError(null);
      } else {
        throw new Error(data.message || "Failed to load orders.");
      }

      // 2. Fetch Active Bill Request
      try {
        const billRes = await fetch(
          `${API_ROUTES.ACTIVE_BILL_REQUEST}?sessionId=${encodeURIComponent(sessionData.sessionId)}`,
          { cache: "no-store" }
        );
        const billData = await billRes.json();
        if (billRes.ok && billData.success && billData.data) {
          setBillRequest(billData.data);

          // 3. If Bill Generated or Paid, fetch the Invoice
          if (
            billData.data.status === "Bill Generated" ||
            billData.data.status === "Paid" ||
            billData.data.status === "Completed"
          ) {
            const invRes = await fetch(
              API_ROUTES.INVOICE_BY_SESSION(sessionData.sessionId),
              { cache: "no-store" }
            );
            const invData = await invRes.json();
            if (invRes.ok && invData.success && invData.data) {
              setInvoice(invData.data);
            }
          }
        }
      } catch {
        // Silently continue if billing endpoint is idle
      }
    } catch (err) {
      console.error("Error loading order data:", err);
      if (!isSilent) {
        setFetchError(err instanceof Error ? err.message : "Could not connect to restaurant server.");
      }
    } finally {
      if (!isSilent) {
        setLoading(false);
        setIsRefreshing(false);
      }
    }
  }, []);

  // Initial load
  useEffect(() => {
    void loadOrderData();
  }, [loadOrderData]);

  // Polling for live status updates every 4 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      void loadOrderData(true);
    }, 4000);

    return () => clearInterval(interval);
  }, [loadOrderData]);

  // ==========================================
  // CONFIRM NOW: Final Order Submission
  // ==========================================
  const handleConfirmNow = async () => {
    if (isSubmittingOrder) return;

    if (cartItems.length === 0) {
      toast.error("Your order list is empty. Add items from the menu first.");
      return;
    }

    const sessionData = getGuestSessionData();
    if (!sessionData?.guestId) {
      toast.error("Guest session not found. Please refresh the page.");
      return;
    }

    try {
      setIsSubmittingOrder(true);

      const batchPayload = {
        guestId: sessionData.guestId,
        tableNo: sessionData.tableNo,
        sessionId: sessionData.sessionId,
        items: cartItems.map((item) => ({
          itemId: item.itemId,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          totalAmount: item.totalAmount,
          imageUrl: item.imageUrl || "",
          specialInstructions: item.specialInstructions || "",
          guestId: sessionData.guestId,
          tableNo: sessionData.tableNo,
          sessionId: sessionData.sessionId,
        })),
      };

      // Attempt batch submission first
      let submissionSuccess = false;
      try {
        const res = await fetch(API_ROUTES.CONFIRMED_ITEMS, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(batchPayload),
        });

        const data = await res.json();
        if (res.ok && data.success) {
          submissionSuccess = true;
        }
      } catch (e) {
        console.warn("Batch submission unavailable, attempting individual submission:", e);
      }

      // Fallback: Submit items individually if batch wasn't accepted
      if (!submissionSuccess) {
        for (const item of cartItems) {
          const singlePayload = {
            guestId: sessionData.guestId,
            tableNo: sessionData.tableNo,
            sessionId: sessionData.sessionId,
            itemId: item.itemId,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            totalAmount: item.totalAmount,
            imageUrl: item.imageUrl || "",
            specialInstructions: item.specialInstructions || "",
          };

          const res = await fetch(API_ROUTES.CONFIRMED_ITEMS, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(singlePayload),
          });

          const data = await res.json();
          if (!res.ok || !data.success) {
            throw new Error(data.message || `Failed to submit order for ${item.name}`);
          }
        }
        submissionSuccess = true;
      }

      // Success: Clear cart ONLY after successful order submission
      clearCart();
      toast.success("Order confirmed and submitted to the manager & kitchen!");

      // Refresh placed orders so manager and customer see updated status
      await loadOrderData(false);
    } catch (err) {
      console.error("Order confirmation failed:", err);
      // Do not clear the customer's cart if order submission fails
      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to submit order. Your items remain saved in My Order."
      );
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  // Delete / cancel an existing confirmed order item (only allowed if still Pending)
  const handleDeleteOrder = async (item: ConfirmedOrderItem) => {
    const sessionData = getGuestSessionData();
    if (!sessionData?.guestId) {
      toast.error("Session expired. Please refresh the page.");
      return;
    }

    if (item.status !== "Pending") {
      toast.error(`Cannot cancel ${item.name} because it is already ${item.status.toLowerCase()}.`);
      return;
    }

    try {
      const res = await fetch(
        `${API_ROUTES.CONFIRMED_ITEM_BY_ID(item._id)}?guestId=${encodeURIComponent(sessionData.guestId)}`,
        { method: "DELETE" }
      );
      const data = await res.json();

      if (res.ok && data.success) {
        setOrders((prev) => prev.filter((o) => o._id !== item._id));
        toast.success(`Cancelled ${item.name} from your orders.`);
      } else {
        throw new Error(data.message || "Failed to remove item.");
      }
    } catch (err) {
      console.error(err);
      toast.error(err instanceof Error ? err.message : "Could not cancel item.");
    }
  };

  // Submit Bill Request
  const handleRequestBill = async () => {
    const sessionData = getGuestSessionData();
    if (!sessionData?.guestId) {
      toast.error("Session information not found. Please refresh.");
      return;
    }

    if (orders.length === 0) {
      toast.error("You have no confirmed orders to bill.");
      return;
    }

    try {
      setIsRequestingBill(true);

      const res = await fetch(API_ROUTES.BILL_REQUESTS, {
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
        if (data.isDuplicate) {
          toast("Bill request is already in progress with the manager.", { icon: "ℹ️" });
        } else {
          toast.success("Bill request submitted! The manager has been notified.");
        }
      } else {
        throw new Error(data.message || "Failed to submit bill request.");
      }
    } catch (err) {
      console.error(err);
      toast.error(err instanceof Error ? err.message : "Error submitting bill request.");
    } finally {
      setIsRequestingBill(false);
    }
  };

  // Calculations for confirmed orders
  const activeOrders = orders.filter((o) => o.status !== "Rejected");
  const subtotal = activeOrders.reduce((acc, item) => acc + item.totalAmount, 0);
  const vatTax = subtotal * 0.05; // 5% VAT
  const grandTotal = subtotal + vatTax;

  // Determine stage progression
  const getOverallStage = () => {
    if (orders.length === 0) return 0;
    if (invoice?.paymentStatus === "Paid") return 5;
    if (billRequest?.status === "Bill Generated" || invoice) return 4;
    if (billRequest?.status === "Requested" || billRequest?.status === "Reviewing") return 3;
    if (orders.some((o) => o.status === "Ready" || o.status === "Served")) return 2;
    if (orders.some((o) => o.status === "Preparing" || o.status === "Cooking")) return 2;
    if (orders.some((o) => o.status === "Confirmed")) return 1;
    return 0; // Placed / Pending
  };

  const currentStage = getOverallStage();

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Pending":
        return (
          <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700">
            <Clock size={12} className="animate-spin" /> Pending Approval
          </span>
        );
      case "Confirmed":
        return (
          <span className="inline-flex items-center gap-1 rounded-full border border-blue-300 bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-700">
            <CheckCircle2 size={12} /> Accepted by Manager
          </span>
        );
      case "Preparing":
      case "Cooking":
        return (
          <span className="inline-flex items-center gap-1 rounded-full border border-purple-300 bg-purple-50 px-2.5 py-0.5 text-xs font-bold text-purple-700">
            <ChefHat size={12} /> Kitchen Preparing
          </span>
        );
      case "Ready":
        return (
          <span className="inline-flex items-center gap-1 rounded-full border border-teal-300 bg-teal-50 px-2.5 py-0.5 text-xs font-bold text-teal-700">
            <Sparkles size={12} /> Ready to Serve
          </span>
        );
      case "Served":
        return (
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
            <CheckCircle size={12} /> Served on Table
          </span>
        );
      case "Completed":
        return (
          <span className="inline-flex items-center gap-1 rounded-full border border-green-300 bg-green-100 px-2.5 py-0.5 text-xs font-bold text-green-800">
            <CheckCircle2 size={12} /> Completed
          </span>
        );
      case "Rejected":
        return (
          <span className="inline-flex items-center gap-1 rounded-full border border-rose-300 bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-700">
            <XCircle size={12} /> Declined
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 rounded-full border border-gray-300 bg-gray-50 px-2.5 py-0.5 text-xs font-bold text-gray-700">
            {status}
          </span>
        );
    }
  };

  const hasAnyItems = cartItems.length > 0 || orders.length > 0;

  return (
    <div className="min-h-screen bg-surface-warm px-4 py-6 text-text-main md:px-8 md:py-10">
      <div className="mx-auto max-w-5xl">
        {/* Header Bar */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/menu"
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
              className="flex items-center gap-1.5 rounded-xl border border-border-soft bg-surface-white px-3 py-2 text-xs font-bold text-brand-muted transition hover:bg-surface-cream disabled:opacity-50"
              title="Refresh live status"
            >
              <RefreshCw size={14} className={isRefreshing ? "animate-spin text-brand-primary" : ""} />
              Live Sync
            </button>
            <div className="flex items-center gap-2">
              <Receipt className="text-brand-primary" size={24} />
              <h1 className="text-xl font-black text-text-main md:text-2xl">My Orders & Bill</h1>
            </div>
          </div>
        </div>

        {/* Dynamic Stepper Bar (Active when confirmed orders exist) */}
        {orders.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 rounded-3xl border border-border-soft bg-surface-white p-5 shadow-xs"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-muted">
                Dining Experience Lifecycle
              </span>
              <span className="text-xs font-semibold text-accent-hover">
                {currentStage === 5
                  ? "Session Completed 🎉"
                  : currentStage === 4
                  ? "Bill Ready for Payment 💳"
                  : currentStage === 3
                  ? "Bill Processing ⏳"
                  : currentStage === 2
                  ? "Kitchen Cooking 👨‍🍳"
                  : currentStage === 1
                  ? "Order Confirmed by Manager 👍"
                  : "Order Placed 📋"}
              </span>
            </div>

            <div className="grid grid-cols-5 gap-2 text-center text-[11px] font-bold">
              {[
                { title: "1. Placed", step: 0 },
                { title: "2. Confirmed", step: 1 },
                { title: "3. Cooking", step: 2 },
                { title: "4. Bill Ready", step: 4 },
                { title: "5. Paid", step: 5 },
              ].map((s) => (
                <div key={s.title} className="flex flex-col items-center">
                  <div
                    className={`mb-1.5 h-2 w-full rounded-full transition-all duration-500 ${
                      currentStage >= s.step ? "bg-accent-gold" : "bg-border-soft"
                    }`}
                  />
                  <span
                    className={
                      currentStage >= s.step
                        ? "text-brand-primary font-bold"
                        : "text-brand-muted/60"
                    }
                  >
                    {s.title}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {loading ? (
          <div className="py-24 text-center text-sm font-medium text-brand-muted">
            <RefreshCw size={24} className="mx-auto mb-3 animate-spin text-brand-primary" />
            Loading your orders & bill status...
          </div>
        ) : fetchError && !hasAnyItems ? (
          <div
            role="alert"
            className="rounded-3xl border border-dashed border-border-soft bg-surface-white py-20 text-center shadow-xs"
          >
            <ShoppingBag size={48} className="mx-auto text-brand-muted/40" />
            <h2 className="mt-4 text-base font-bold text-text-main">
              Could Not Load Your Orders
            </h2>
            <p className="mx-auto mt-1 max-w-md text-xs text-brand-muted">{fetchError}</p>
            <Link
              href="/menu"
              className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-brand-primary px-6 py-3 text-xs font-bold text-white shadow-lg shadow-brand-primary/10 hover:bg-accent-hover"
            >
              Return to Menu
            </Link>
          </div>
        ) : !hasAnyItems ? (
          <div className="rounded-3xl border border-dashed border-border-soft bg-surface-white py-20 text-center shadow-xs">
            <ShoppingBag size={48} className="mx-auto text-brand-muted/40" />
            <h2 className="mt-4 text-base font-bold text-text-main">No Orders Placed Yet!</h2>
            <p className="mt-1 text-xs text-brand-muted">
              Select delicious items from our menu and click Confirm Selection to see them here.
            </p>
            <Link
              href="/menu"
              className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-brand-primary px-6 py-3 text-xs font-bold text-white shadow-lg shadow-brand-primary/10 hover:bg-accent-hover"
            >
              Browse Menu
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {/* Orders & Cart Column (2 Columns on Desktop) */}
            <div className="space-y-6 lg:col-span-2">
              
              {/* ======================================================== */}
              {/* 1. UNCONFIRMED ITEMS TO CONFIRM (Customer Cart Review) */}
              {/* ======================================================== */}
              {cartItems.length > 0 && (
                <div className="rounded-3xl border-2 border-accent-gold/40 bg-surface-white p-5 shadow-md">
                  <div className="flex flex-col gap-1 border-b border-border-soft pb-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent-gold text-brand-primary text-xs font-black">
                          {itemCount}
                        </span>
                        <h2 className="text-base font-black text-brand-primary">
                          Review Your Order (Ready to Confirm)
                        </h2>
                      </div>
                      <p className="mt-0.5 text-xs text-brand-muted">
                        Review or edit your items, then click <strong>Confirm Now</strong> to send to the kitchen.
                      </p>
                    </div>

                    <span className="self-start rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 sm:self-auto">
                      Awaiting Confirmation
                    </span>
                  </div>

                  {/* Cart Items List */}
                  <div className="mt-4 space-y-3">
                    <AnimatePresence>
                      {cartItems.map((item) => (
                        <motion.div
                          key={item.id}
                          layout
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          className="flex flex-col gap-2 rounded-2xl border border-border-soft bg-surface-warm p-3.5 transition sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="flex items-center gap-3">
                            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-surface-cream">
                              {item.imageUrl ? (
                                <img
                                  src={item.imageUrl}
                                  alt={item.name}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full items-center justify-center text-brand-muted">
                                  <Utensils size={20} />
                                </div>
                              )}
                            </div>

                            <div>
                              <h3 className="text-sm font-bold text-text-main">
                                {item.name}
                              </h3>
                              <p className="text-xs text-brand-muted">
                                Unit Price: ৳{item.price}
                              </p>
                              {item.specialInstructions && (
                                <p className="mt-0.5 text-[11px] italic text-brand-muted">
                                  Note: &quot;{item.specialInstructions}&quot;
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-4 border-t border-border-soft pt-2 sm:border-t-0 sm:pt-0">
                            {/* Quantity Controls */}
                            <div className="flex items-center gap-2 rounded-xl border border-border-soft bg-surface-white px-2 py-1">
                              <button
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                className="rounded-lg p-1 text-brand-muted hover:bg-surface-cream transition"
                                title="Decrease quantity"
                              >
                                <Minus size={13} />
                              </button>
                              <span className="min-w-5 text-center text-xs font-bold text-brand-primary">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                className="rounded-lg p-1 text-brand-muted hover:bg-surface-cream transition"
                                title="Increase quantity"
                              >
                                <Plus size={13} />
                              </button>
                            </div>

                            {/* Item Total */}
                            <span className="text-sm font-black text-brand-primary min-w-16 text-right">
                              ৳{item.totalAmount.toFixed(2)}
                            </span>

                            {/* Delete Individual Item */}
                            <button
                              onClick={() => removeFromCart(item.id)}
                              className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 transition"
                              title="Delete this item"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>

                  {/* Confirm Now Banner Button */}
                  <div className="mt-5 border-t border-border-soft pt-4">
                    <div className="mb-3 flex items-center justify-between text-xs font-bold text-brand-muted">
                      <span>Order Subtotal ({itemCount} {itemCount === 1 ? "item" : "items"}):</span>
                      <span className="text-base font-black text-brand-primary">
                        ৳{cartTotal.toFixed(2)}
                      </span>
                    </div>

                    <button
                      onClick={handleConfirmNow}
                      disabled={isSubmittingOrder}
                      data-testid="confirm-now-button"
                      className="flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-primary py-3.5 text-sm font-bold text-white shadow-xl hover:bg-accent-hover transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                    >
                      {isSubmittingOrder ? (
                        <>
                          <RefreshCw size={17} className="animate-spin" />
                          Submitting Order to Kitchen...
                        </>
                      ) : (
                        <>
                          <SendHorizontal size={17} />
                          Confirm Now • ৳{cartTotal.toFixed(2)}
                        </>
                      )}
                    </button>
                    <p className="mt-2 text-center text-[10px] text-brand-muted">
                      Clicking Confirm Now submits your order directly to the restaurant manager and kitchen.
                    </p>
                  </div>
                </div>
              )}

              {/* ======================================================== */}
              {/* 2. PLACED / CONFIRMED ORDERS (Backend Active Orders)    */}
              {/* ======================================================== */}
              {orders.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-border-soft pb-2">
                    <span className="text-xs font-bold text-brand-muted">
                      PLACED ORDERS ({orders.length})
                    </span>
                    <span className="flex items-center gap-1.5 text-xs font-bold text-brand-primary">
                      <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                      Live Kitchen Tracking
                    </span>
                  </div>

                  <AnimatePresence>
                    {orders.map((item) => {
                      const isPending = item.status === "Pending";
                      return (
                        <motion.div
                          key={item._id}
                          layout
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          className="flex flex-col gap-3 rounded-2xl border border-border-soft bg-surface-white p-4 shadow-sm transition hover:shadow-md"
                        >
                          <div className="flex items-start gap-4">
                            {/* Item Image */}
                            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-surface-cream">
                              {item.imageUrl ? (
                                <img
                                  src={item.imageUrl}
                                  alt={item.name}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full items-center justify-center text-brand-muted">
                                  <Utensils size={24} />
                                </div>
                              )}
                            </div>

                            {/* Details */}
                            <div className="flex flex-1 flex-col justify-between self-stretch">
                              <div>
                                <div className="flex items-start justify-between gap-2">
                                  <div>
                                    <h3 className="text-sm font-bold text-text-main md:text-base">
                                      {item.name}
                                    </h3>
                                    {item.orderNumber && (
                                      <span className="text-[10px] font-mono text-brand-muted">
                                        {item.orderNumber}
                                      </span>
                                    )}
                                  </div>

                                  {/* Only Pending orders can be deleted by customer */}
                                  {isPending ? (
                                    <button
                                      onClick={() => handleDeleteOrder(item)}
                                      className="rounded-lg p-1.5 text-rose-500 transition hover:bg-rose-50"
                                      title="Cancel this pending item"
                                    >
                                      <Trash2 size={16} />
                                    </button>
                                  ) : (
                                    <span
                                      className="text-[10px] text-brand-muted"
                                      title="Cannot cancel - already processing"
                                    >
                                      Processing
                                    </span>
                                  )}
                                </div>

                                <p className="mt-0.5 text-xs text-brand-muted">
                                  Unit Price: ৳{item.price}
                                </p>

                                {item.rejectionReason && (
                                  <p className="mt-1 rounded-lg bg-rose-50 p-1.5 text-[11px] font-medium text-rose-700">
                                    Reason: {item.rejectionReason}
                                  </p>
                                )}
                              </div>

                              <div className="mt-2 flex items-center justify-between">
                                <span className="rounded-lg bg-surface-cream px-2.5 py-1 text-xs font-bold text-brand-primary">
                                  Qty: {item.quantity}
                                </span>
                                <span className="text-base font-black text-brand-primary">
                                  ৳{item.totalAmount}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Status row */}
                          <div className="flex items-center justify-between border-t border-border-soft pt-2.5">
                            <span className="text-[11px] font-semibold text-brand-muted">
                              Kitchen Status:
                            </span>
                            <div>{getStatusBadge(item.status)}</div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>

                  {/* Generated Invoice View (When Available) */}
                  {invoice && (
                    <motion.div
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-6 rounded-3xl border-2 border-accent-gold/40 bg-surface-white p-6 shadow-md print:border-none print:shadow-none"
                    >
                      <div className="flex items-center justify-between border-b border-border-soft pb-4">
                        <div>
                          <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-accent-hover">
                            <FileText size={16} /> Official Invoice
                          </span>
                          <h2 className="text-lg font-black text-brand-primary">
                            {invoice.invoiceNo}
                          </h2>
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-black ${
                              invoice.paymentStatus === "Paid"
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {invoice.paymentStatus === "Paid" ? "PAID ✓" : "UNPAID"}
                          </span>

                          <button
                            onClick={() => window.print()}
                            className="flex items-center gap-1.5 rounded-xl border border-border-soft bg-surface-cream px-3 py-1.5 text-xs font-bold text-brand-primary hover:bg-border-soft"
                          >
                            <Printer size={14} /> Print
                          </button>
                        </div>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-brand-muted">
                        <div>
                          <p className="font-bold text-text-main">{invoice.restaurantName}</p>
                          <p>{invoice.restaurantAddress}</p>
                          <p>{invoice.restaurantPhone}</p>
                        </div>
                        <div className="text-right">
                          <p>
                            Table: <strong className="text-text-main">{invoice.tableNo}</strong>
                          </p>
                          <p>
                            Session: <span className="font-mono">{invoice.sessionId}</span>
                          </p>
                          <p>
                            Date: {new Date(invoice.createdAt).toLocaleDateString()}{" "}
                            {new Date(invoice.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>

                      {/* Itemized Table */}
                      <div className="mt-4 overflow-hidden rounded-xl border border-border-soft">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-surface-cream text-brand-muted">
                            <tr>
                              <th className="p-2.5">Item</th>
                              <th className="p-2.5 text-center">Qty</th>
                              <th className="p-2.5 text-right">Price</th>
                              <th className="p-2.5 text-right">Total</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border-soft">
                            {invoice.items.map((it, idx) => (
                              <tr key={idx}>
                                <td className="p-2.5 font-bold text-text-main">{it.name}</td>
                                <td className="p-2.5 text-center">{it.quantity}</td>
                                <td className="p-2.5 text-right">৳{it.unitPrice}</td>
                                <td className="p-2.5 text-right font-bold text-brand-primary">
                                  ৳{it.totalAmount}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* Summary Totals */}
                      <div className="mt-4 space-y-1.5 text-xs text-right">
                        <div className="flex justify-between text-brand-muted">
                          <span>Subtotal:</span>
                          <span className="font-bold text-text-main">৳{invoice.subtotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-brand-muted">
                          <span>VAT / Service Charge (5%):</span>
                          <span className="font-bold text-text-main">৳{invoice.taxAmount.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between border-t border-dashed border-border-soft pt-2 text-base font-black text-brand-primary">
                          <span>Payable Grand Total:</span>
                          <span className="text-xl">৳{invoice.grandTotal.toFixed(2)}</span>
                        </div>
                      </div>

                      {invoice.paymentStatus === "Paid" && (
                        <div className="mt-5 rounded-2xl bg-emerald-50 p-4 text-center">
                          <p className="font-bold text-emerald-800">
                            Payment of ৳{invoice.grandTotal.toFixed(2)} successfully settled via{" "}
                            {invoice.paymentMethod || "Cash"}!
                          </p>
                          <p className="mt-1 text-xs text-emerald-700">
                            Thank you for dining with us! We hope to see you again soon.
                          </p>
                          <button
                            onClick={() => {
                              startNewSession(session?.tableNo);
                              window.location.href = "/";
                            }}
                            className="mt-3 inline-flex items-center gap-2 rounded-xl bg-brand-primary px-4 py-2 text-xs font-bold text-white shadow-md hover:bg-accent-hover"
                          >
                            Start New Dining Session
                          </button>
                        </div>
                      )}
                    </motion.div>
                  )}
                </div>
              )}
            </div>

            {/* Total Bill Calculation Summary (1 Column on Desktop) */}
            <div className="space-y-6">
              
              {/* Draft Cart Summary (if unconfirmed items exist) */}
              {cartItems.length > 0 && (
                <div className="rounded-3xl border-2 border-accent-gold/40 bg-surface-white p-6 shadow-md">
                  <div className="flex items-center gap-2 border-b border-border-soft pb-4">
                    <Sparkles className="text-accent-gold" size={20} />
                    <h2 className="text-base font-bold text-text-main">Items to Confirm</h2>
                  </div>

                  <div className="mt-4 space-y-3 text-xs">
                    <div className="flex justify-between text-brand-muted">
                      <span>Items Count</span>
                      <span className="font-bold text-text-main">{itemCount} items</span>
                    </div>

                    <div className="flex justify-between text-brand-muted">
                      <span>Items Subtotal</span>
                      <span className="font-bold text-text-main">৳{cartTotal.toFixed(2)}</span>
                    </div>

                    <div className="my-2 border-t border-dashed border-border-soft pt-3">
                      <div className="flex justify-between text-base font-black text-brand-primary">
                        <span>Total to Confirm</span>
                        <span className="text-xl">৳{cartTotal.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handleConfirmNow}
                    disabled={isSubmittingOrder}
                    data-testid="confirm-now-sidebar-button"
                    className="mt-5 w-full flex items-center justify-center gap-2 rounded-2xl bg-brand-primary py-3.5 text-xs font-bold text-white shadow-lg hover:bg-accent-hover transition disabled:opacity-60 cursor-pointer"
                  >
                    {isSubmittingOrder ? (
                      <>
                        <RefreshCw size={14} className="animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <SendHorizontal size={14} />
                        Confirm Now
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* Confirmed Orders Bill Summary */}
              {orders.length > 0 && (
                <div className="rounded-3xl border border-border-soft bg-surface-white p-6 shadow-md">
                  <div className="flex items-center gap-2 border-b border-border-soft pb-4">
                    <Receipt className="text-brand-primary" size={20} />
                    <h2 className="text-base font-bold text-text-main">Confirmed Orders Bill</h2>
                  </div>

                  <div className="mt-4 space-y-3 text-xs">
                    <div className="flex justify-between text-brand-muted">
                      <span>Placed Items ({activeOrders.reduce((a, b) => a + b.quantity, 0)} items)</span>
                      <span className="font-bold text-text-main">৳{subtotal.toFixed(2)}</span>
                    </div>

                    <div className="flex justify-between text-brand-muted">
                      <span>VAT & Service Charge (5%)</span>
                      <span className="font-bold text-text-main">৳{vatTax.toFixed(2)}</span>
                    </div>

                    <div className="my-2 border-t border-dashed border-border-soft pt-3">
                      <div className="flex justify-between text-base font-black text-brand-primary">
                        <span>Grand Total Bill</span>
                        <span className="text-xl">৳{grandTotal.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Bill Status Box */}
                  <div className="mt-6 space-y-3">
                    {invoice?.paymentStatus === "Paid" ? (
                      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-center">
                        <CheckCircle2 size={24} className="mx-auto text-emerald-600 mb-1" />
                        <p className="text-xs font-bold text-emerald-800">
                          Bill Paid & Completed
                        </p>
                        <p className="mt-1 text-[11px] text-emerald-700">
                          Payment confirmed by restaurant manager.
                        </p>
                      </div>
                    ) : billRequest ? (
                      <div className="rounded-2xl border border-accent-gold/40 bg-surface-cream p-4 text-center">
                        <div className="flex items-center justify-center gap-2 text-xs font-bold text-brand-primary">
                          <Clock size={16} className="animate-spin text-accent-hover" />
                          Status: {billRequest.status}
                        </div>
                        <p className="mt-1 text-[11px] text-brand-muted">
                          {billRequest.status === "Requested"
                            ? "Waiter and Manager have been alerted."
                            : billRequest.status === "Reviewing"
                            ? "Manager is finalizing your bill invoice."
                            : "Invoice generated! Please review below."}
                        </p>
                      </div>
                    ) : (
                      <div className="rounded-xl bg-surface-cream p-3 text-center">
                        <p className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-brand-muted">
                          <Clock size={14} className="text-amber-500" />
                          {orders.some((o) => o.status === "Preparing")
                            ? "Food Preparing in Kitchen"
                            : orders.some((o) => o.status === "Ready" || o.status === "Served")
                            ? "Food Ready / Served"
                            : "Order Received by Kitchen"}
                        </p>
                      </div>
                    )}

                    {/* Bill Request Button */}
                    {invoice?.paymentStatus !== "Paid" && (
                      <button
                        onClick={handleRequestBill}
                        disabled={
                          isRequestingBill ||
                          billRequest?.status === "Requested" ||
                          billRequest?.status === "Reviewing"
                        }
                        className="w-full rounded-2xl bg-emerald-600 py-3.5 text-xs font-bold text-white shadow-lg shadow-emerald-200 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                      >
                        {isRequestingBill
                          ? "Submitting Request..."
                          : billRequest?.status === "Requested" || billRequest?.status === "Reviewing"
                          ? "Bill Request Under Review..."
                          : billRequest?.status === "Bill Generated"
                          ? "Bill Ready (Review Below)"
                          : "Request Bill / Pay Now"}
                      </button>
                    )}

                    <p className="text-center text-[10px] text-brand-muted">
                      Requests are sent directly to table management.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

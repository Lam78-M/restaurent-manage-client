"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, ShoppingBag, Receipt, Volume2, VolumeX, ArrowRight, X } from "lucide-react";
import toast from "react-hot-toast";
import { getManagerTenantApi } from "@/lib/api-config";

export interface LiveAlertOrder {
  _id: string;
  orderNumber?: string;
  tableNo?: string;
  name: string;
  quantity: number;
  totalAmount: number;
  status: string;
  createdAt?: string;
}

export interface LiveAlertBill {
  _id: string;
  tableNo?: string;
  grandTotal: number;
  status: string;
  requestedAt?: string;
}

/**
 * Plays a gentle two-tone chime using the Web Audio API (no external audio file needed).
 */
function playAlertChime(type: "order" | "bill" = "order") {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    if (ctx.state === "suspended") {
      void ctx.resume();
    }

    const now = ctx.currentTime;
    const notes = type === "order" ? [659.25, 880] : [523.25, 659.25, 783.99];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);

      gain.gain.setValueAtTime(0.001, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.14 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.35);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.36);
    });
  } catch {
    // Ignore autoplay restriction errors until user interacts with page
  }
}

export function useManagerLiveAlerts(slug: string, defaultAudioEnabled = true) {
  const router = useRouter();
  const [pendingOrders, setPendingOrders] = useState<LiveAlertOrder[]>([]);
  const [openBills, setOpenBills] = useState<LiveAlertBill[]>([]);
  const [soundEnabled, setSoundEnabled] = useState(defaultAudioEnabled);

  const seenOrdersRef = useRef<Set<string> | null>(null);
  const seenBillsRef = useRef<Set<string> | null>(null);
  const soundEnabledRef = useRef(soundEnabled);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  // Read saved per-restaurant mute preference on mount
  useEffect(() => {
    const key = `manager_sound_enabled:${slug}`;
    const stored = window.localStorage.getItem(key);
    if (stored === "false") {
      window.setTimeout(() => setSoundEnabled(false), 0);
    }
  }, [slug]);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      window.localStorage.setItem(`manager_sound_enabled:${slug}`, String(next));
      if (next) {
        playAlertChime("order");
        toast.success("Order sound alerts turned ON");
      } else {
        toast("Order sound alerts muted", { icon: "🔇" });
      }
      return next;
    });
  }, [slug]);

  const testChime = useCallback(() => {
    playAlertChime("order");
    toast.success("Alert sound is working!");
  }, []);

  const poll = useCallback(async () => {
    const api = getManagerTenantApi(slug);
    try {
      const [ordersRes, billsRes] = await Promise.all([
        fetch(api.ORDERS, { cache: "no-store" }),
        fetch(api.BILL_REQUESTS, { cache: "no-store" }),
      ]);

      if (ordersRes.ok) {
        const ordersData = await ordersRes.json();
        const allOrders: LiveAlertOrder[] = Array.isArray(ordersData.data)
          ? ordersData.data
          : [];
        const pending = allOrders.filter((o) => o.status === "Pending");
        setPendingOrders(pending);

        if (seenOrdersRef.current === null) {
          // Baseline on first load so existing orders don't spam toasts
          seenOrdersRef.current = new Set(pending.map((o) => o._id));
        } else {
          const fresh = pending.filter((o) => !seenOrdersRef.current!.has(o._id));
          if (fresh.length > 0) {
            fresh.forEach((o) => seenOrdersRef.current!.add(o._id));
            if (soundEnabledRef.current) {
              playAlertChime("order");
            }

            const first = fresh[0];
            const summary =
              fresh.length === 1
                ? `Table ${first.tableNo || "01"} • ${first.quantity}× ${first.name}`
                : `${fresh.length} new items ordered (e.g. Table ${first.tableNo || "01"})`;

            toast.custom(
              (t) => (
                <div
                  className={`${
                    t.visible ? "animate-in fade-in slide-in-from-top-3" : "opacity-0"
                  } pointer-events-auto flex w-[min(92vw,360px)] items-start gap-3 rounded-2xl border-2 border-accent-gold bg-brand-primary p-4 text-white shadow-2xl`}
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-gold text-brand-primary">
                    <ShoppingBag size={20} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-black text-accent-gold">New Customer Order!</p>
                    <p className="mt-0.5 truncate text-xs text-white/90">{summary}</p>
                    <button
                      onClick={() => {
                        toast.dismiss(t.id);
                        router.push(`/${slug}/manager/orders`);
                      }}
                      className="mt-2 inline-flex cursor-pointer items-center gap-1 rounded-lg bg-accent-gold px-2.5 py-1 text-[11px] font-black text-brand-primary hover:bg-accent-hover"
                    >
                      Open Live Orders <ArrowRight size={12} />
                    </button>
                  </div>
                  <button
                    onClick={() => toast.dismiss(t.id)}
                    aria-label="Dismiss notification"
                    className="rounded-lg p-1 text-white/60 hover:bg-white/10 hover:text-white cursor-pointer"
                  >
                    <X size={16} />
                  </button>
                </div>
              ),
              { duration: 9000, position: "top-right" }
            );
          }
        }
      }

      if (billsRes.ok) {
        const billsData = await billsRes.json();
        const allBills: LiveAlertBill[] = Array.isArray(billsData.data) ? billsData.data : [];
        const open = allBills.filter(
          (b) => b.status === "Requested" || b.status === "Reviewing"
        );
        setOpenBills(open);

        if (seenBillsRef.current === null) {
          seenBillsRef.current = new Set(open.map((b) => b._id));
        } else {
          const freshBills = open.filter((b) => !seenBillsRef.current!.has(b._id));
          if (freshBills.length > 0) {
            freshBills.forEach((b) => seenBillsRef.current!.add(b._id));
            if (soundEnabledRef.current) {
              playAlertChime("bill");
            }

            const firstBill = freshBills[0];
            toast.custom(
              (t) => (
                <div
                  className={`${
                    t.visible ? "animate-in fade-in slide-in-from-top-3" : "opacity-0"
                  } pointer-events-auto flex w-[min(92vw,360px)] items-start gap-3 rounded-2xl border-2 border-emerald-400 bg-brand-primary p-4 text-white shadow-2xl`}
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-400 text-brand-primary">
                    <Receipt size={20} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-black text-emerald-300">Bill Requested!</p>
                    <p className="mt-0.5 text-xs text-white/90">
                      Table {firstBill.tableNo || "01"} is waiting for their invoice.
                    </p>
                    <button
                      onClick={() => {
                        toast.dismiss(t.id);
                        router.push(`/${slug}/manager/billing`);
                      }}
                      className="mt-2 inline-flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-400 px-2.5 py-1 text-[11px] font-black text-brand-primary"
                    >
                      Open Billing <ArrowRight size={12} />
                    </button>
                  </div>
                  <button
                    onClick={() => toast.dismiss(t.id)}
                    aria-label="Dismiss notification"
                    className="rounded-lg p-1 text-white/60 hover:bg-white/10 hover:text-white cursor-pointer"
                  >
                    <X size={16} />
                  </button>
                </div>
              ),
              { duration: 9000, position: "top-right" }
            );
          }
        }
      }
    } catch {
      // Silent retry on next poll interval
    }
  }, [slug, router]);

  useEffect(() => {
    const t = window.setTimeout(() => void poll(), 300);
    const interval = window.setInterval(() => void poll(), 5000);
    return () => {
      window.clearTimeout(t);
      window.clearInterval(interval);
    };
  }, [poll]);

  return {
    pendingOrders,
    openBills,
    pendingOrderCount: pendingOrders.length,
    openBillCount: openBills.length,
    totalAlerts: pendingOrders.length + openBills.length,
    soundEnabled,
    toggleSound,
    testChime,
  };
}

export function ManagerAlertBell({
  slug,
  currency,
  pendingOrders,
  openBills,
  soundEnabled,
  toggleSound,
  testChime,
}: {
  slug: string;
  currency: string;
  pendingOrders: LiveAlertOrder[];
  openBills: LiveAlertBill[];
  soundEnabled: boolean;
  toggleSound: () => void;
  testChime: () => void;
}) {
  const [open, setOpen] = useState(false);
  const total = pendingOrders.length + openBills.length;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={`Notifications (${total})`}
        className={`relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border transition ${
          total > 0
            ? "border-accent-gold bg-accent-gold/15 text-brand-primary"
            : "border-border-soft bg-surface-white text-brand-primary hover:bg-surface-cream"
        }`}
      >
        <Bell size={19} className={total > 0 ? "animate-pulse" : ""} />
        {total > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-black text-white shadow">
            {total > 99 ? "99+" : total}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-50 mt-2 w-[min(92vw,340px)] overflow-hidden rounded-2xl border border-border-soft bg-surface-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-border-soft bg-surface-cream px-4 py-3">
              <div>
                <p className="text-xs font-black text-brand-primary">Live Alerts ({total})</p>
                <p className="text-[10px] text-brand-muted">Auto-checks every 5 seconds</p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={toggleSound}
                  title={soundEnabled ? "Mute alert sound" : "Unmute alert sound"}
                  className="rounded-lg border border-border-soft bg-surface-white p-1.5 text-brand-primary hover:bg-border-soft cursor-pointer"
                >
                  {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
                </button>
                <button
                  type="button"
                  onClick={testChime}
                  className="rounded-lg border border-border-soft bg-surface-white px-2 py-1 text-[10px] font-bold text-brand-primary hover:bg-border-soft cursor-pointer"
                >
                  Test
                </button>
              </div>
            </div>

            <div className="max-h-80 overflow-y-auto divide-y divide-border-soft">
              {total === 0 ? (
                <div className="p-6 text-center text-xs text-brand-muted">
                  All caught up! No pending orders or bill requests right now.
                </div>
              ) : (
                <>
                  {pendingOrders.slice(0, 6).map((o) => (
                    <Link
                      key={o._id}
                      href={`/${slug}/manager/orders`}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 transition hover:bg-surface-warm"
                    >
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                        <ShoppingBag size={15} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold text-text-main">
                          Table {o.tableNo || "01"} • {o.quantity}× {o.name}
                        </p>
                        <p className="text-[10px] text-amber-700 font-semibold">
                          Pending approval • {currency}
                          {Number(o.totalAmount || 0).toFixed(0)}
                        </p>
                      </div>
                    </Link>
                  ))}
                  {openBills.slice(0, 4).map((b) => (
                    <Link
                      key={b._id}
                      href={`/${slug}/manager/billing`}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 transition hover:bg-surface-warm"
                    >
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                        <Receipt size={15} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold text-text-main">
                          Bill Request • Table {b.tableNo || "01"}
                        </p>
                        <p className="text-[10px] text-emerald-700 font-semibold">
                          {currency}
                          {Number(b.grandTotal || 0).toFixed(2)} • {b.status}
                        </p>
                      </div>
                    </Link>
                  ))}
                </>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 border-t border-border-soft bg-surface-warm p-2.5">
              <Link
                href={`/${slug}/manager/orders`}
                onClick={() => setOpen(false)}
                className="rounded-xl bg-brand-primary py-2 text-center text-[11px] font-bold text-white"
              >
                Live Orders ({pendingOrders.length})
              </Link>
              <Link
                href={`/${slug}/manager/billing`}
                onClick={() => setOpen(false)}
                className="rounded-xl border border-border-soft bg-surface-white py-2 text-center text-[11px] font-bold text-brand-primary"
              >
                Bills ({openBills.length})
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

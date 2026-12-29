"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Utensils, ShoppingBag } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useCart } from "@/lib/cart-context";

export default function FloatingOrderButton() {
  const pathname = usePathname();
  const { itemCount } = useCart();

  // Hide on dashboard or if already on My Order page
  if (
    !pathname ||
    pathname.startsWith("/restaurant-dashboard") ||
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/restaurant/dashboard") ||
    pathname === "/customers-order"
  ) {
    return null;
  }

  return (
    <aside
      aria-label="Floating My Order Navigation"
      className="fixed bottom-6 right-6 z-40 sm:bottom-8 sm:right-8"
    >
      <Link
        href="/customers-order"
        data-testid="floating-order-button"
        className="group relative flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full bg-brand-primary text-accent-gold shadow-2xl border-2 border-accent-gold/40 transition-all duration-300 hover:bg-accent-hover hover:scale-105 active:scale-95"
        aria-label={`View My Order with ${itemCount} items`}
      >
        <ShoppingBag size={24} className="sm:hidden" />
        <ShoppingBag size={26} className="hidden sm:block" />

        <AnimatePresence>
          {itemCount > 0 && (
            <motion.span
              key={itemCount}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 25 }}
              data-testid="floating-order-badge"
              className="absolute -top-1.5 -right-1.5 flex h-6 min-w-6 items-center justify-center rounded-full bg-accent-gold px-1.5 text-xs font-black text-brand-primary shadow-lg border-2 border-surface-white"
            >
              {itemCount > 99 ? "99+" : itemCount}
            </motion.span>
          )}
        </AnimatePresence>

        {/* Tooltip on desktop hover */}
        <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-xl bg-brand-primary/95 px-3 py-1.5 text-xs font-bold text-white shadow-lg backdrop-blur-xs transition-opacity group-hover:block">
          My Order {itemCount > 0 ? `(${itemCount})` : ""}
        </span>
      </Link>
    </aside>
  );
}

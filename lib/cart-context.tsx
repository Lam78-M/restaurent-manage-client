"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from "react";

export interface CartItem {
  id: string; // Unique cart item identifier
  itemId: string;
  name: string;
  price: number;
  quantity: number;
  totalAmount: number;
  imageUrl?: string;
  specialInstructions?: string;
}

export interface AddCartItemInput {
  itemId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl?: string;
  specialInstructions?: string;
}

interface CartContextType {
  cartItems: CartItem[];
  itemCount: number;
  cartTotal: number;
  addToCart: (item: AddCartItemInput) => void;
  removeFromCart: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, newQuantity: number) => void;
  clearCart: () => void;
}

const CART_STORAGE_KEY = "restaurant_cart_items";
const CART_UPDATE_EVENT = "restaurant_cart_updated";

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isMounted, setIsMounted] = useState(false);

  // Initialize from sessionStorage on client mount
  useEffect(() => {
    setIsMounted(true);
    try {
      if (typeof window !== "undefined") {
        const stored = sessionStorage.getItem(CART_STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            setCartItems(parsed);
          }
        }
      }
    } catch (err) {
      console.error("Failed to load cart from sessionStorage:", err);
    }
  }, []);

  // Listen for storage / custom events to sync across tabs/components
  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleCustomSync = (e: Event) => {
      const customEvent = e as CustomEvent<CartItem[]>;
      if (Array.isArray(customEvent.detail)) {
        setCartItems(customEvent.detail);
      }
    };

    window.addEventListener(CART_UPDATE_EVENT, handleCustomSync);
    return () => {
      window.removeEventListener(CART_UPDATE_EVENT, handleCustomSync);
    };
  }, []);

  // Helper to persist state to sessionStorage & broadcast update
  const persistCart = useCallback((updatedItems: CartItem[]) => {
    setCartItems(updatedItems);
    try {
      if (typeof window !== "undefined") {
        sessionStorage.setItem(CART_STORAGE_KEY, JSON.stringify(updatedItems));
        window.dispatchEvent(
          new CustomEvent(CART_UPDATE_EVENT, { detail: updatedItems })
        );
      }
    } catch (err) {
      console.error("Failed to persist cart to sessionStorage:", err);
    }
  }, []);

  // Add item to cart
  const addToCart = useCallback(
    (input: AddCartItemInput) => {
      setCartItems((prevItems) => {
        const cleanInstructions = (input.specialInstructions || "").trim();
        const existingIndex = prevItems.findIndex(
          (item) =>
            item.itemId === input.itemId &&
            (item.specialInstructions || "").trim() === cleanInstructions
        );

        let updated: CartItem[];
        if (existingIndex > -1) {
          const existing = prevItems[existingIndex];
          const newQty = existing.quantity + input.quantity;
          const updatedItem: CartItem = {
            ...existing,
            quantity: newQty,
            totalAmount: parseFloat((existing.price * newQty).toFixed(2)),
          };
          updated = [...prevItems];
          updated[existingIndex] = updatedItem;
        } else {
          const newItem: CartItem = {
            id: `${input.itemId}-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
            itemId: input.itemId,
            name: input.name,
            price: input.price,
            quantity: input.quantity,
            totalAmount: parseFloat((input.price * input.quantity).toFixed(2)),
            imageUrl: input.imageUrl || "",
            specialInstructions: cleanInstructions || undefined,
          };
          updated = [newItem, ...prevItems];
        }

        try {
          if (typeof window !== "undefined") {
            sessionStorage.setItem(CART_STORAGE_KEY, JSON.stringify(updated));
            window.dispatchEvent(
              new CustomEvent(CART_UPDATE_EVENT, { detail: updated })
            );
          }
        } catch (err) {
          console.error("Failed to update cart storage:", err);
        }

        return updated;
      });
    },
    []
  );

  // Remove item from cart
  const removeFromCart = useCallback(
    (cartItemId: string) => {
      setCartItems((prevItems) => {
        const updated = prevItems.filter((item) => item.id !== cartItemId);
        try {
          if (typeof window !== "undefined") {
            sessionStorage.setItem(CART_STORAGE_KEY, JSON.stringify(updated));
            window.dispatchEvent(
              new CustomEvent(CART_UPDATE_EVENT, { detail: updated })
            );
          }
        } catch (err) {
          console.error("Failed to update cart storage:", err);
        }
        return updated;
      });
    },
    []
  );

  // Update item quantity
  const updateQuantity = useCallback(
    (cartItemId: string, newQuantity: number) => {
      if (newQuantity <= 0) {
        removeFromCart(cartItemId);
        return;
      }

      setCartItems((prevItems) => {
        const updated = prevItems.map((item) => {
          if (item.id === cartItemId) {
            return {
              ...item,
              quantity: newQuantity,
              totalAmount: parseFloat((item.price * newQuantity).toFixed(2)),
            };
          }
          return item;
        });

        try {
          if (typeof window !== "undefined") {
            sessionStorage.setItem(CART_STORAGE_KEY, JSON.stringify(updated));
            window.dispatchEvent(
              new CustomEvent(CART_UPDATE_EVENT, { detail: updated })
            );
          }
        } catch (err) {
          console.error("Failed to update cart storage:", err);
        }

        return updated;
      });
    },
    [removeFromCart]
  );

  // Clear cart
  const clearCart = useCallback(() => {
    setCartItems([]);
    try {
      if (typeof window !== "undefined") {
        sessionStorage.removeItem(CART_STORAGE_KEY);
        window.dispatchEvent(
          new CustomEvent(CART_UPDATE_EVENT, { detail: [] })
        );
      }
    } catch (err) {
      console.error("Failed to clear cart storage:", err);
    }
  }, []);

  // Compute total item count (sum of quantities)
  const itemCount = useMemo(() => {
    if (!isMounted) return 0;
    return cartItems.reduce((acc, item) => acc + item.quantity, 0);
  }, [cartItems, isMounted]);

  // Compute total amount
  const cartTotal = useMemo(() => {
    if (!isMounted) return 0;
    return parseFloat(
      cartItems.reduce((acc, item) => acc + item.totalAmount, 0).toFixed(2)
    );
  }, [cartItems, isMounted]);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        itemCount,
        cartTotal,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}

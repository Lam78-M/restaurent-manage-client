"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
} from "react";

export interface CartItem {
  id: string;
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
  slug: string;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

function getCartKeys(slug: string) {
  const clean = (slug || "savor").trim().toLowerCase();
  return {
    storageKey: `restaurant_cart:${clean}`,
    eventName: `restaurant_cart_updated:${clean}`,
  };
}

export function CartProvider({
  slug = "savor",
  children,
}: {
  slug?: string;
  children: React.ReactNode;
}) {
  const { storageKey, eventName } = useMemo(() => getCartKeys(slug), [slug]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isMounted, setIsMounted] = useState(false);

  // Hydrate tenant-scoped cart from sessionStorage on client mount / slug switch
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setIsMounted(true);
      try {
        const stored = sessionStorage.getItem(storageKey);
        if (stored) {
          const parsed = JSON.parse(stored);
          setCartItems(Array.isArray(parsed) ? parsed : []);
        } else {
          setCartItems([]);
        }
      } catch (err) {
        console.error("Failed to load cart from sessionStorage:", err);
        setCartItems([]);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [storageKey]);

  // Sync across components within the SAME restaurant slug only
  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleCustomSync = (e: Event) => {
      const customEvent = e as CustomEvent<CartItem[]>;
      if (Array.isArray(customEvent.detail)) {
        setCartItems(customEvent.detail);
      }
    };
    window.addEventListener(eventName, handleCustomSync);
    return () => window.removeEventListener(eventName, handleCustomSync);
  }, [eventName]);

  const writeStorage = useCallback(
    (updated: CartItem[]) => {
      try {
        if (typeof window !== "undefined") {
          sessionStorage.setItem(storageKey, JSON.stringify(updated));
          window.dispatchEvent(new CustomEvent(eventName, { detail: updated }));
        }
      } catch (err) {
        console.error("Failed to update cart storage:", err);
      }
    },
    [storageKey, eventName]
  );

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

        writeStorage(updated);
        return updated;
      });
    },
    [writeStorage]
  );

  const removeFromCart = useCallback(
    (cartItemId: string) => {
      setCartItems((prevItems) => {
        const updated = prevItems.filter((item) => item.id !== cartItemId);
        writeStorage(updated);
        return updated;
      });
    },
    [writeStorage]
  );

  const updateQuantity = useCallback(
    (cartItemId: string, newQuantity: number) => {
      if (newQuantity <= 0) {
        removeFromCart(cartItemId);
        return;
      }
      setCartItems((prevItems) => {
        const updated = prevItems.map((item) =>
          item.id === cartItemId
            ? {
                ...item,
                quantity: newQuantity,
                totalAmount: parseFloat((item.price * newQuantity).toFixed(2)),
              }
            : item
        );
        writeStorage(updated);
        return updated;
      });
    },
    [removeFromCart, writeStorage]
  );

  const clearCart = useCallback(() => {
    setCartItems([]);
    try {
      if (typeof window !== "undefined") {
        sessionStorage.removeItem(storageKey);
        window.dispatchEvent(new CustomEvent(eventName, { detail: [] }));
      }
    } catch (err) {
      console.error("Failed to clear cart storage:", err);
    }
  }, [storageKey, eventName]);

  const itemCount = useMemo(() => {
    if (!isMounted) return 0;
    return cartItems.reduce((acc, item) => acc + item.quantity, 0);
  }, [cartItems, isMounted]);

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
        slug,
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

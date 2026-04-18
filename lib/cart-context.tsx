"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import type { CartItem } from "@/lib/types/notion";
import { useToast } from "@/components/toast";

interface CartContextValue {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity">) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  getTotalPriceInCents: () => number;
  getTotalItems: () => number;
}

const CartContext = createContext<CartContextValue | null>(null);

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}

function parsePriceStringToCents(price: string): number {
  const cleaned = price.replace(/[^0-9.]/g, "");
  const num = parseFloat(cleaned);
  if (isNaN(num)) return 0;
  return Math.round(num * 100);
}

export function CartProvider({ children }: { children: ReactNode }): ReactNode {
  const [items, setItems] = useState<CartItem[]>([]);
  const { showToast } = useToast();

  const addItem = useCallback(
    (item: Omit<CartItem, "quantity">) => {
      setItems((prev) => {
        const existingIndex = prev.findIndex(
          (existing) =>
            existing.name === item.name && existing.price === item.price
        );

        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: updated[existingIndex].quantity + 1,
          };
          return updated;
        }

        const priceInCents =
          item.priceInCents > 0
            ? item.priceInCents
            : parsePriceStringToCents(item.price);

        return [
          ...prev,
          { ...item, quantity: 1, priceInCents },
        ];
      });
      showToast(`${item.name} added to cart`, "success");
    },
    [showToast]
  );

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const updateQuantity = useCallback((id: string, quantity: number) => {
    if (quantity < 1) return;
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, quantity } : item))
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const getTotalPriceInCents = useCallback((): number => {
    return items.reduce(
      (total, item) => total + item.priceInCents * item.quantity,
      0
    );
  }, [items]);

  const getTotalItems = useCallback((): number => {
    return items.reduce((total, item) => total + item.quantity, 0);
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        getTotalPriceInCents,
        getTotalItems,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from "react";
import type { CartItem } from "@/lib/types/commerce";
import { useToast } from "@/components/toast";

const CART_STORAGE_KEY = "bakedbites.cart.v1";

interface CartContextValue {
  items: CartItem[];
  isHydrated: boolean;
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
  if (Number.isNaN(num)) return 0;
  return Math.round(num * 100);
}

function readStoredCart(): CartItem[] {
  if (typeof window === "undefined") {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter((item): item is CartItem => {
      if (typeof item !== "object" || item === null) {
        return false;
      }
      const row = item as Record<string, unknown>;
      return (
        typeof row.id === "string" &&
        typeof row.name === "string" &&
        typeof row.price === "string" &&
        typeof row.quantity === "number" &&
        typeof row.priceInCents === "number"
      );
    });
  } catch {
    return [];
  }
}

function capQuantity(quantity: number, stockCount: number | undefined): number {
  if (stockCount === undefined) {
    return quantity;
  }
  return Math.min(quantity, Math.max(0, stockCount));
}

export function CartProvider({ children }: { children: ReactNode }): ReactNode {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isHydrated, setIsHydrated] = useState<boolean>(false);
  const { showToast } = useToast();

  useEffect(() => {
    setItems(readStoredCart());
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items, isHydrated]);

  const addItem = useCallback(
    (item: Omit<CartItem, "quantity">) => {
      const stockCap = item.stockCount;
      setItems((prev) => {
        const existingIndex = prev.findIndex(
          (existing) => existing.id === item.id
        );

        if (existingIndex >= 0) {
          const existing = prev[existingIndex];
          const nextQty = capQuantity(existing.quantity + 1, stockCap ?? existing.stockCount);
          if (nextQty === existing.quantity) {
            return prev;
          }
          const updated = [...prev];
          updated[existingIndex] = {
            ...existing,
            quantity: nextQty,
            stockCount: stockCap ?? existing.stockCount,
            leadTimeHours: item.leadTimeHours ?? existing.leadTimeHours,
          };
          return updated;
        }

        if (stockCap !== undefined && stockCap < 1) {
          return prev;
        }

        const priceInCents =
          item.priceInCents > 0
            ? item.priceInCents
            : parsePriceStringToCents(item.price);

        return [
          ...prev,
          {
            ...item,
            quantity: 1,
            priceInCents,
          },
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
      prev.map((item) => {
        if (item.id !== id) {
          return item;
        }
        return {
          ...item,
          quantity: capQuantity(quantity, item.stockCount),
        };
      })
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
        isHydrated,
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

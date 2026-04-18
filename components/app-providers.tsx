"use client";

import type { ReactNode } from "react";
import { ToastProvider } from "@/components/toast";
import { CartProvider } from "@/lib/cart-context";

export function AppProviders({ children }: { children: ReactNode }): ReactNode {
  return (
    <ToastProvider>
      <CartProvider>{children}</CartProvider>
    </ToastProvider>
  );
}

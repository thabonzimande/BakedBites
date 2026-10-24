"use client";

import { useState, type ReactNode } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CartSidebar } from "@/components/cart-sidebar";
import { CartCheckoutModal } from "@/components/cart-checkout-modal";
import { useLockSmoothScroll } from "@/components/motion/smooth-scroll";

export function SiteShell({ children }: { children: ReactNode }): ReactNode {
  const [cartOpen, setCartOpen] = useState<boolean>(false);
  const [checkoutOpen, setCheckoutOpen] = useState<boolean>(false);
  useLockSmoothScroll({ locked: cartOpen || checkoutOpen });

  return (
    <div className="flex min-h-screen flex-col font-body">
      <SiteHeader onCartClick={() => setCartOpen(true)} />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <CartSidebar
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        onCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />
      <CartCheckoutModal
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
      />
    </div>
  );
}

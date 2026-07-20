"use client";

import { ShoppingCart } from "lucide-react";
import { useCart } from "@/lib/cart-context";

interface CartButtonProps {
  onClick: () => void;
}

export function CartButton({ onClick }: CartButtonProps): React.ReactNode {
  const { getTotalItems, isHydrated } = useCart();
  const totalItems = getTotalItems();
  const showBadge = isHydrated && totalItems > 0;

  return (
    <button
      type="button"
      onClick={onClick}
      className="focus-ring relative rounded-full p-2.5 text-deep-chocolate transition-colors hover:bg-pastel-peach/60"
      aria-label={
        showBadge
          ? `Open cart, ${totalItems} item${totalItems === 1 ? "" : "s"}`
          : "Open cart"
      }
    >
      <ShoppingCart className="h-5 w-5" />
      {showBadge ? (
        <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-caramel-gold px-1 text-[10px] font-bold leading-none text-white shadow-sm ring-2 ring-vanilla-white">
          {totalItems > 99 ? "99+" : totalItems}
        </span>
      ) : null}
    </button>
  );
}

"use client";

import { ShoppingCart } from "lucide-react";
import { useCart } from "@/lib/cart-context";

interface CartButtonProps {
  onClick: () => void;
}

export function CartButton({ onClick }: CartButtonProps): React.ReactNode {
  const { getTotalItems } = useCart();
  const totalItems = getTotalItems();

  return (
    <button
      onClick={onClick}
      className="relative p-2 rounded-full hover:bg-soft-buttercream transition-colors"
      aria-label="Open cart"
    >
      <ShoppingCart className="h-5 w-5 text-deep-chocolate" />
      {totalItems > 0 && (
        <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-caramel-gold text-[10px] font-bold text-white">
          {totalItems}
        </span>
      )}
    </button>
  );
}

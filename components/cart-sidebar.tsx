"use client";

import { X, Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { Button } from "@/components/ui/button";
import Image from "next/image";

interface CartSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onCheckout: () => void;
}

function formatCentsToCurrency(cents: number): string {
  return `R${(cents / 100).toFixed(2)}`;
}

export function CartSidebar({
  isOpen,
  onClose,
  onCheckout,
}: CartSidebarProps): React.ReactNode {
  const { items, removeItem, updateQuantity, getTotalPriceInCents } = useCart();

  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
        onClick={onClose}
      />
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl z-50 flex flex-col animate-fade-in-scale">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="font-serif text-xl text-deep-chocolate">
            Your Cart
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <p className="text-muted-foreground text-lg mb-2">
                Your cart is empty
              </p>
              <p className="text-sm text-muted-foreground">
                Browse our shop to add delicious treats!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-3 p-3 rounded-xl bg-soft-buttercream/50"
                >
                  {item.image && (
                    <div className="relative h-16 w-16 flex-shrink-0 rounded-lg overflow-hidden">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-sm text-deep-chocolate truncate">
                      {item.name}
                    </h3>
                    <p className="text-caramel-gold font-semibold text-sm">
                      {item.price}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <button
                        onClick={() =>
                          updateQuantity(item.id, item.quantity - 1)
                        }
                        disabled={item.quantity <= 1}
                        className="h-6 w-6 flex items-center justify-center rounded-full bg-white border hover:bg-gray-50 disabled:opacity-40"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="text-sm font-medium w-6 text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() =>
                          updateQuantity(item.id, item.quantity + 1)
                        }
                        className="h-6 w-6 flex items-center justify-center rounded-full bg-white border hover:bg-gray-50"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-col items-end justify-between">
                    <button
                      onClick={() => removeItem(item.id)}
                      className="p-1 hover:text-red-500 text-gray-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    <span className="text-xs text-muted-foreground">
                      {formatCentsToCurrency(item.priceInCents * item.quantity)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t p-4 space-y-3">
            <div className="flex justify-between items-center">
              <span className="font-medium text-deep-chocolate">Total</span>
              <span className="font-bold text-lg text-caramel-gold">
                {formatCentsToCurrency(getTotalPriceInCents())}
              </span>
            </div>
            <Button
              onClick={onCheckout}
              className="w-full btn-3d bg-caramel-gold text-white hover:bg-caramel-gold/90 h-12 text-base"
            >
              Proceed to Checkout
            </Button>
          </div>
        )}
      </div>
    </>
  );
}

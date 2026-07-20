"use client";

import Image from "next/image";
import Link from "next/link";
import { X, Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { Button } from "@/components/ui/button";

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
  const { items, removeItem, updateQuantity, getTotalPriceInCents, getTotalItems } =
    useCart();

  if (!isOpen) return null;

  const itemCount = getTotalItems();

  return (
    <>
      <div
        className="fixed inset-0 z-50 bg-deep-chocolate/40 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
        aria-hidden
      />
      <aside
        className="cart-drawer fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col border-l border-border/70 bg-soft-buttercream shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
      >
        <div className="flex items-center justify-between border-b border-border/60 bg-vanilla-white/90 px-4 py-4 backdrop-blur-sm">
          <div>
            <h2
              id="cart-drawer-title"
              className="font-serif text-xl text-deep-chocolate"
            >
              Your cart
            </h2>
            <p className="text-xs text-muted-foreground">
              {itemCount === 0
                ? "Ready when you are"
                : `${itemCount} item${itemCount === 1 ? "" : "s"}`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="focus-ring rounded-full p-2 text-deep-chocolate hover:bg-pastel-peach/60"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center px-6 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-pastel-peach/70 text-caramel-gold">
                <ShoppingBag className="h-6 w-6" aria-hidden />
              </div>
              <p className="font-serif text-xl text-deep-chocolate">
                Your cart is empty
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                Browse the shop and add something sweet.
              </p>
              <Link
                href="/shop"
                onClick={onClose}
                className="focus-ring mt-6 inline-flex rounded-full bg-caramel-gold px-5 py-2.5 text-sm font-medium text-white transition hover:bg-caramel-gold/90"
              >
                Go to shop
              </Link>
            </div>
          ) : (
            <ul className="space-y-3">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="flex gap-3 rounded-2xl border border-border/50 bg-white/85 p-3 shadow-sm"
                >
                  <div className="relative h-[4.5rem] w-[4.5rem] flex-shrink-0 overflow-hidden rounded-xl bg-pastel-peach/40">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[10px] text-muted-foreground">
                        No photo
                      </div>
                    )}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="truncate font-medium text-sm text-deep-chocolate">
                        {item.name}
                      </h3>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="focus-ring rounded-full p-1 text-muted-foreground hover:bg-pastel-peach/50 hover:text-deep-chocolate"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="text-sm font-semibold text-caramel-gold">
                      {item.price}
                    </p>
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-vanilla-white p-0.5">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.id, item.quantity - 1)
                          }
                          disabled={item.quantity <= 1}
                          className="focus-ring flex h-7 w-7 items-center justify-center rounded-full hover:bg-soft-buttercream disabled:opacity-40"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-7 text-center text-sm font-medium tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.id, item.quantity + 1)
                          }
                          disabled={
                            item.stockCount !== undefined &&
                            item.quantity >= item.stockCount
                          }
                          className="focus-ring flex h-7 w-7 items-center justify-center rounded-full hover:bg-soft-buttercream disabled:opacity-40"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="text-xs font-medium tabular-nums text-deep-chocolate">
                        {formatCentsToCurrency(
                          item.priceInCents * item.quantity
                        )}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 ? (
          <div className="sticky-checkout-bar border-t border-border/60 bg-vanilla-white/95 px-4 pt-4 backdrop-blur-sm">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Subtotal</span>
              <span className="font-serif text-xl font-medium text-caramel-gold">
                {formatCentsToCurrency(getTotalPriceInCents())}
              </span>
            </div>
            <Button
              onClick={onCheckout}
              className="focus-ring btn-3d h-12 w-full text-base bg-caramel-gold text-white hover:bg-caramel-gold/90"
            >
              Proceed to checkout
            </Button>
            <p className="mt-2 pb-1 text-center text-[11px] text-muted-foreground">
              Delivery fees calculated at checkout
            </p>
          </div>
        ) : null}
      </aside>
    </>
  );
}

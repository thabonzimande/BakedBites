"use client";

import Image from "next/image";
import { useState } from "react";
import { Clock3, ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { Button } from "@/components/ui/button";
import { Sparkle } from "@/components/brand/sparkle";
import { TiltCard } from "@/components/motion/pointer";
import type { ShopProduct } from "@/lib/types/commerce";
import { truncateDescription } from "@/lib/truncate-description";

interface ProductGridProps {
  products: ShopProduct[];
}

interface SparklePop {
  productId: string;
  key: number;
}

function stockPillClass(inStock: boolean, lowStock: boolean): string {
  if (!inStock) {
    return "stock-pill stock-pill--out";
  }
  if (lowStock) {
    return "stock-pill stock-pill--low";
  }
  return "stock-pill stock-pill--ok";
}

function stockLabel(
  inStock: boolean,
  stockCount: number,
  lowStock: boolean
): string {
  if (!inStock) {
    return "Out of stock";
  }
  if (lowStock) {
    return `Only ${stockCount} left`;
  }
  return "In stock";
}

function leadTimeLabel(hours: number): string | null {
  if (hours <= 0) {
    return null;
  }
  if (hours < 24) {
    return `${hours}h notice`;
  }
  const days = Math.ceil(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} notice`;
}

export function ProductGrid({ products }: ProductGridProps): React.ReactNode {
  const { addItem } = useCart();
  const [sparklePop, setSparklePop] = useState<SparklePop | null>(null);

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {products.map((product) => {
        const imageUrl =
          product.images.length > 0 ? product.images[0].url : null;
        const inStock = product.availability === "In Stock";
        const lowStock =
          inStock && product.stockCount <= product.lowStockThreshold;
        const lead = leadTimeLabel(product.leadTimeHours);

        return (
          <TiltCard key={product.id} className="h-full">
            <article className="card-lift group flex h-full flex-col overflow-hidden rounded-lg border border-border bg-card">
            <div className="relative aspect-square w-full overflow-hidden bg-muted">
              {imageUrl !== null && imageUrl.length > 0 ? (
                <Image
                  src={imageUrl}
                  alt={product.name}
                  fill
                  className="object-cover object-center"
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                />
              ) : (
                <div className="flex h-full items-center justify-center px-2 text-center text-xs text-muted-foreground">
                  Photo coming soon
                </div>
              )}

              <div className="absolute left-2 top-2 flex flex-col gap-1">
                <span className={stockPillClass(inStock, lowStock)}>
                  {stockLabel(inStock, product.stockCount, lowStock)}
                </span>
                {product.isFeatured ? (
                  <span className="stock-pill stock-pill--featured">
                    <Sparkle className="h-2.5 w-2.5" />
                    Featured
                  </span>
                ) : null}
              </div>

              {!inStock ? (
                <div className="absolute inset-0 bg-bb-cream/50" aria-hidden />
              ) : null}
            </div>

            <div className="flex flex-1 flex-col p-2.5 sm:p-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-bb-ink-pink">
                {product.category}
              </p>
              <h3 className="mt-1 line-clamp-2 font-heading text-sm font-semibold leading-snug text-bb-ink sm:text-base">
                {product.name}
              </h3>
              <p className="mt-1 line-clamp-2 hidden font-body text-[11px] leading-relaxed text-muted-foreground sm:block">
                {truncateDescription(product.description, 80)}
              </p>

              <div className="mt-2 flex flex-wrap items-end justify-between gap-1">
                <p className="text-sm font-bold text-bb-ink">
                  {product.price}
                </p>
                {lead !== null ? (
                  <p className="inline-flex items-center gap-0.5 text-[10px] text-muted-foreground">
                    <Clock3 className="h-2.5 w-2.5" aria-hidden />
                    {lead}
                  </p>
                ) : null}
              </div>

              <div className="relative mt-3 pb-1 pr-1">
                {sparklePop !== null && sparklePop.productId === product.id ? (
                  <span
                    key={sparklePop.key}
                    className="sparkle-pop pointer-events-none absolute -right-0.5 -top-2.5 z-10 text-bb-hot"
                    onAnimationEnd={() => setSparklePop(null)}
                  >
                    <Sparkle className="h-5 w-5" />
                  </span>
                ) : null}
                <Button
                  size="sm"
                  className="h-8 w-full gap-1.5 px-2 text-xs sm:h-9 sm:text-sm"
                  disabled={!inStock}
                  onClick={() => {
                    const key = Date.now();
                    setSparklePop({ productId: product.id, key });
                    window.setTimeout(() => {
                      setSparklePop((current) =>
                        current !== null && current.key === key ? null : current
                      );
                    }, 700);
                    addItem({
                      id: product.id,
                      name: product.name,
                      price: product.price,
                      priceInCents: product.priceInCents,
                      image:
                        imageUrl !== null && imageUrl.length > 0
                          ? imageUrl
                          : undefined,
                      stockCount: product.stockCount,
                      leadTimeHours: product.leadTimeHours,
                    });
                  }}
                >
                  <ShoppingBag className="h-3.5 w-3.5" aria-hidden />
                  {inStock ? "Add to cart" : "Out of stock"}
                </Button>
              </div>
            </div>
          </article>
          </TiltCard>
        );
      })}
    </div>
  );
}

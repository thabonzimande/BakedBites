"use client";

import Image from "next/image";
import { Clock3, ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { Button } from "@/components/ui/button";
import type { ShopProduct } from "@/lib/types/commerce";
import { truncateDescription } from "@/lib/truncate-description";

interface ProductGridProps {
  products: ShopProduct[];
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
          <article
            key={product.id}
            className="card-3d group flex flex-col overflow-hidden rounded-xl border border-border/70 bg-white/95"
          >
            <div className="relative aspect-square w-full overflow-hidden bg-soft-buttercream">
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
                  <span className="stock-pill bg-caramel-gold/90 text-white">
                    Featured
                  </span>
                ) : null}
              </div>

              {!inStock ? (
                <div
                  className="absolute inset-0 bg-vanilla-white/45 backdrop-blur-[1px]"
                  aria-hidden
                />
              ) : null}
            </div>

            <div className="flex flex-1 flex-col p-2.5 sm:p-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-caramel-gold/90">
                {product.category}
              </p>
              <h3 className="mt-0.5 line-clamp-2 font-serif text-sm leading-snug text-deep-chocolate sm:text-base">
                {product.name}
              </h3>
              <p className="mt-1 line-clamp-2 hidden font-body text-[11px] leading-relaxed text-muted-foreground sm:block">
                {truncateDescription(product.description, 80)}
              </p>

              <div className="mt-2 flex flex-wrap items-end justify-between gap-1">
                <p className="text-sm font-semibold text-caramel-gold">
                  {product.price}
                </p>
                {lead !== null ? (
                  <p className="inline-flex items-center gap-0.5 text-[10px] text-muted-foreground">
                    <Clock3 className="h-2.5 w-2.5" aria-hidden />
                    {lead}
                  </p>
                ) : null}
              </div>

              <div className="mt-2.5">
                <Button
                  size="sm"
                  className="focus-ring btn-3d h-8 w-full gap-1.5 bg-caramel-gold px-2 text-xs text-white hover:bg-caramel-gold/90 sm:h-9 sm:text-sm"
                  disabled={!inStock}
                  onClick={() => {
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
        );
      })}
    </div>
  );
}

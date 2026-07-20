"use client";

import Link from "next/link";
import type { ShopProduct } from "@/lib/types/commerce";
import { ProductGrid } from "@/components/product-grid";
import { Button } from "@/components/ui/button";

interface ShopPreviewSectionProps {
  products: ShopProduct[];
}

export function ShopPreviewSection({
  products,
}: ShopPreviewSectionProps): React.ReactNode {
  return (
    <section className="relative overflow-hidden py-16 md:py-20">
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-soft-buttercream/80 via-transparent to-pastel-peach/30"
        aria-hidden
      />
      <div className="relative mx-auto max-w-6xl px-4">
        <div className="mb-10 text-center md:mb-12">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-caramel-gold">
            From the kitchen
          </p>
          <h2 className="display-heading mt-2">Shop preview</h2>
          <p className="mx-auto mt-3 max-w-lg font-serif text-lg text-muted-foreground">
            A taste of what we bake — fresh from our kitchen.
          </p>
        </div>

        {products.length === 0 ? (
          <p className="text-center text-muted-foreground">
            New treats coming soon — visit the shop or contact us for custom
            orders.
          </p>
        ) : (
          <ProductGrid products={products} />
        )}

        <div className="mt-12 flex justify-center">
          <Button
            asChild
            className="focus-ring btn-3d rounded-full bg-caramel-gold px-10 py-6 text-base text-white hover:bg-caramel-gold/90"
          >
            <Link href="/shop">View full collection</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

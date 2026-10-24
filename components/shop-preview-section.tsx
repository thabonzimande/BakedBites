"use client";

import Link from "next/link";
import type { ShopProduct } from "@/lib/types/commerce";
import { ProductGrid } from "@/components/product-grid";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/brand/reveal";
import { VelocitySkew } from "@/components/motion/velocity-skew";

interface ShopPreviewSectionProps {
  products: ShopProduct[];
}

export function ShopPreviewSection({
  products,
}: ShopPreviewSectionProps): React.ReactNode {
  return (
    <section className="overflow-x-clip py-16 md:py-24">
      <Reveal className="mx-auto max-w-6xl px-4">
        <div className="mb-10 max-w-xl md:mb-14">
          <p className="eyebrow">From the kitchen</p>
          <VelocitySkew strength={1} className="mt-3">
            <h2 className="font-heading text-display-lg font-semibold text-bb-ink">
              Shop preview
            </h2>
          </VelocitySkew>
          <p className="mt-4 text-lede text-muted-foreground">
            A taste of what we bake — fresh from our kitchen.
          </p>
        </div>

        {products.length === 0 ? (
          <p className="text-muted-foreground">
            New treats coming soon — visit the shop or contact us for custom
            orders.
          </p>
        ) : (
          <ProductGrid products={products} />
        )}

        <div className="mt-12 flex md:justify-end">
          <Button asChild size="lg">
            <Link href="/shop">View full collection</Link>
          </Button>
        </div>
      </Reveal>
    </section>
  );
}

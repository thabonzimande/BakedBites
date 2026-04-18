"use client";

import Link from "next/link";
import type { ShopProduct } from "@/lib/types/notion";
import { ProductGrid } from "@/components/product-grid";
import { Button } from "@/components/ui/button";

interface ShopPreviewSectionProps {
  products: ShopProduct[];
}

export function ShopPreviewSection({
  products,
}: ShopPreviewSectionProps): React.ReactNode {
  return (
    <section className="py-16 md:py-20">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mb-10 text-center">
          <h2 className="font-heading text-4xl text-deep-chocolate md:text-5xl">
            Shop preview
          </h2>
          <p className="mt-3 font-serif text-lg text-muted-foreground">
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
            className="btn-3d rounded-full bg-caramel-gold px-10 py-6 text-base text-white hover:bg-caramel-gold/90"
          >
            <Link href="/shop">View full collection</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

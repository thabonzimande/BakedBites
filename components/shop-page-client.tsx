"use client";

import Link from "next/link";
import type { ShopProduct } from "@/lib/types/notion";
import { ProductGrid } from "@/components/product-grid";

interface ShopPageClientProps {
  products: ShopProduct[];
}

export function ShopPageClient({ products }: ShopPageClientProps): React.ReactNode {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-10 text-center">
        <h1 className="font-heading text-4xl text-deep-chocolate md:text-5xl">
          Shop
        </h1>
        <p className="mt-3 font-serif text-lg text-muted-foreground">
          Cakes, cupcakes, and treats — add to cart and check out when
          you&apos;re ready. Read our{" "}
          <Link href="/how-to-order" className="text-caramel-gold underline">
            ordering policies
          </Link>{" "}
          first.
        </p>
      </div>

      {products.length === 0 ? (
        <p className="text-center text-muted-foreground">
          We&apos;re updating our menu — please check back soon or get in touch
          for a custom order.
        </p>
      ) : (
        <ProductGrid products={products} />
      )}
    </div>
  );
}

"use client";

import Link from "next/link";
import type { ShopProduct } from "@/lib/types/commerce";
import { ProductGrid } from "@/components/product-grid";

interface ShopPageClientProps {
  products: ShopProduct[];
  activeCategory: string | null;
  activeOccasion: string | null;
}

const CATEGORIES: readonly { label: string; value: string }[] = [
  { label: "All", value: "" },
  { label: "Cakes", value: "cakes" },
  { label: "Cupcakes", value: "cupcakes" },
  { label: "Treats", value: "treats" },
];

const OCCASIONS: readonly { label: string; value: string }[] = [
  { label: "Any occasion", value: "" },
  { label: "Birthday", value: "birthday" },
  { label: "Wedding", value: "wedding" },
  { label: "Baby shower", value: "baby_shower" },
  { label: "Corporate", value: "corporate" },
  { label: "Just because", value: "just_because" },
  { label: "Custom", value: "custom" },
];

function buildShopHref(category: string, occasion: string): string {
  const params = new URLSearchParams();
  if (category.length > 0) {
    params.set("category", category);
  }
  if (occasion.length > 0) {
    params.set("occasion", occasion);
  }
  const qs = params.toString();
  return qs.length > 0 ? `/shop?${qs}` : "/shop";
}

export function ShopPageClient({
  products,
  activeCategory,
  activeOccasion,
}: ShopPageClientProps): React.ReactNode {
  const category = activeCategory ?? "";
  const occasion = activeOccasion ?? "";
  const resultLabel =
    products.length === 1 ? "1 treat" : `${products.length} treats`;

  return (
    <div className="min-h-[70vh]">
      <div className="mx-auto max-w-6xl px-4 py-10 md:py-16">
        <div className="mb-10 max-w-xl md:mb-12">
          <p className="eyebrow">Order online</p>
          <h1 className="mt-3 font-heading text-display-lg font-semibold text-bb-ink">
            Shop
          </h1>
          <p className="mt-4 text-lede text-muted-foreground">
            Cakes, cupcakes, and treats — add to cart and check out when
            you&apos;re ready. Read our{" "}
            <Link
              href="/how-to-order"
              className="focus-ring rounded-sm text-bb-ink-pink underline decoration-2 underline-offset-4 hover:decoration-bb-hot"
            >
              ordering policies
            </Link>{" "}
            first.
          </p>
        </div>

        <div className="mb-10 border-y border-border py-5">
          <div className="flex flex-col gap-5">
            <div>
              <p className="eyebrow mb-2 text-muted-foreground">Category</p>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((entry) => {
                  const href = buildShopHref(entry.value, occasion);
                  const isActive = category === entry.value;
                  return (
                    <Link
                      key={entry.label}
                      href={href}
                      className={`filter-chip focus-ring ${
                        isActive
                          ? "border-bb-ink bg-bb-ink text-bb-cream shadow-hard-sm"
                          : "bg-card text-bb-ink hover:bg-muted"
                      }`}
                    >
                      {entry.label}
                    </Link>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="eyebrow mb-2 text-muted-foreground">Occasion</p>
              <div className="flex flex-wrap gap-2">
                {OCCASIONS.map((entry) => {
                  const href = buildShopHref(category, entry.value);
                  const isActive = occasion === entry.value;
                  return (
                    <Link
                      key={entry.label}
                      href={href}
                      className={`filter-chip focus-ring ${
                        isActive
                          ? "border-bb-ink bg-bb-blush text-bb-ink"
                          : "border-transparent bg-muted text-bb-ink hover:border-input"
                      }`}
                    >
                      {entry.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>

          <p className="mt-5 text-xs text-muted-foreground">
            Showing <span className="font-semibold text-bb-ink">{resultLabel}</span>
            {category.length > 0 || occasion.length > 0 ? (
              <>
                {" "}
                ·{" "}
                <Link href="/shop" className="focus-ring rounded-sm font-semibold text-bb-ink-pink underline-offset-2 hover:underline">
                  Clear filters
                </Link>
              </>
            ) : null}
          </p>
        </div>

        {products.length === 0 ? (
          <div className="rounded-lg border-2 border-dashed border-border px-6 py-16 text-center">
            <p className="font-heading text-display-sm font-semibold text-bb-ink">
              Nothing matches these filters
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              Try another category, or{" "}
              <Link href="/contact" className="focus-ring rounded-sm font-semibold text-bb-ink-pink underline">
                ask for a custom order
              </Link>
              .
            </p>
          </div>
        ) : (
          <ProductGrid products={products} />
        )}
      </div>
    </div>
  );
}

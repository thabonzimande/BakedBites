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
    <div className="professional-gradient-bg min-h-[70vh]">
      <div className="mx-auto max-w-6xl px-4 py-10 md:py-14">
        <div className="mb-10 text-center md:mb-12">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-caramel-gold">
            Order online
          </p>
          <h1 className="display-heading mt-2">Shop</h1>
          <p className="mx-auto mt-3 max-w-xl font-serif text-base text-muted-foreground md:text-lg">
            Cakes, cupcakes, and treats — add to cart and check out when
            you&apos;re ready. Read our{" "}
            <Link
              href="/how-to-order"
              className="text-caramel-gold underline decoration-caramel-gold/40 underline-offset-4 transition hover:decoration-caramel-gold"
            >
              ordering policies
            </Link>{" "}
            first.
          </p>
        </div>

        <div className="mb-8 rounded-2xl border border-border/60 bg-white/70 p-4 shadow-[0_8px_24px_hsl(25_15%_40%/0.05)] backdrop-blur-sm md:p-5">
          <div className="flex flex-col gap-5">
            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Category
              </p>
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
                          ? "bg-caramel-gold text-white shadow-sm"
                          : "border border-border/80 bg-vanilla-white text-deep-chocolate hover:border-caramel-gold/35 hover:bg-pastel-peach/40"
                      }`}
                    >
                      {entry.label}
                    </Link>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Occasion
              </p>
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
                          ? "border border-caramel-gold/30 bg-pastel-peach text-deep-chocolate"
                          : "border border-transparent bg-soft-buttercream/80 text-muted-foreground hover:border-border hover:text-deep-chocolate"
                      }`}
                    >
                      {entry.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>

          <p className="mt-4 border-t border-border/50 pt-3 text-xs text-muted-foreground">
            Showing <span className="font-medium text-deep-chocolate">{resultLabel}</span>
            {category.length > 0 || occasion.length > 0 ? (
              <>
                {" "}
                ·{" "}
                <Link href="/shop" className="text-caramel-gold underline-offset-2 hover:underline">
                  Clear filters
                </Link>
              </>
            ) : null}
          </p>
        </div>

        {products.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-white/60 px-6 py-16 text-center">
            <p className="font-serif text-xl text-deep-chocolate">
              Nothing matches these filters
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              Try another category, or{" "}
              <Link href="/contact" className="text-caramel-gold underline">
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

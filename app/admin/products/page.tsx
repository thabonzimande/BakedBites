import { createAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/admin";
import { mapProductRow, type ProductRow } from "@/lib/products/map-product-row";
import { AdminProductEditForm } from "@/components/admin-product-edit-form";
import { formatZarFromCents } from "@/lib/types/commerce";

export default async function AdminProductsPage(): Promise<React.ReactNode> {
  if (!isSupabaseAdminConfigured()) {
    return (
      <div className="rounded-lg border border-dashed border-input bg-card p-8 text-center text-muted-foreground">
        Configure Supabase env vars to manage products.
      </div>
    );
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("products")
    .select("*")
    .order("name", { ascending: true });

  if (error) {
    throw new Error(`Failed to load products: ${error.message}`);
  }

  const products = ((data ?? []) as ProductRow[]).map(mapProductRow);

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-heading text-display-md font-semibold text-bb-ink">Products</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Adjust stock, price, and visibility.
        </p>
      </div>

      <ul className="space-y-4">
        {products.map((product) => {
          const lowStock = product.stockCount <= product.lowStockThreshold;
          return (
            <li
              key={product.id}
              className="rounded-lg border border-border bg-card p-4 md:p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium text-bb-ink">
                      {product.name}
                    </p>
                    {!product.isActive ? (
                      <span className="stock-pill stock-pill--out">Hidden</span>
                    ) : null}
                    {lowStock ? (
                      <span className="stock-pill stock-pill--low">
                        Low stock
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {product.slug} · {formatZarFromCents(product.priceCents)}
                  </p>
                  <p className="mt-2 text-sm text-bb-ink">
                    Stock:{" "}
                    <span className="font-semibold tabular-nums">
                      {product.stockCount}
                    </span>
                  </p>
                </div>
                <AdminProductEditForm
                  productId={product.id}
                  stockCount={product.stockCount}
                  priceCents={product.priceCents}
                  isActive={product.isActive}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

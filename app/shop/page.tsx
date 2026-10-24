import { ShopPageClient } from "@/components/shop-page-client";
import { getShopProducts } from "@/lib/get-shop-products";

export const dynamic = "force-dynamic";

interface ShopPageProps {
  searchParams: { category?: string; occasion?: string };
}

export default async function ShopPage({
  searchParams,
}: ShopPageProps): Promise<React.ReactNode> {
  const category =
    typeof searchParams.category === "string" &&
    searchParams.category.length > 0
      ? searchParams.category
      : null;
  const occasion =
    typeof searchParams.occasion === "string" &&
    searchParams.occasion.length > 0
      ? searchParams.occasion
      : null;

  const { products } = await getShopProducts({
    category,
    occasion,
    featuredOnly: false,
  });

  return (
    <ShopPageClient
      products={products}
      activeCategory={category}
      activeOccasion={occasion}
    />
  );
}

import { ShopPageClient } from "@/components/shop-page-client";
import { getShopProducts } from "@/lib/get-shop-products";

export default async function ShopPage(): Promise<React.ReactNode> {
  const { products } = await getShopProducts();

  return <ShopPageClient products={products} />;
}

import { BAKED_BITES_PRODUCTS } from "@/lib/baked-bites-catalog";
import { getBakedBitesGalleryImages } from "@/lib/public-assets";
import type { ShopProduct } from "@/lib/types/notion";

export interface ShopProductsResult {
  products: ShopProduct[];
  configMissing: boolean;
  fetchError: string | null;
}

function mergeProductsWithGalleryImages(base: ShopProduct[]): ShopProduct[] {
  const gallerySrcs = getBakedBitesGalleryImages().map((entry) => entry.src);
  if (gallerySrcs.length === 0) {
    return base;
  }
  return base.map((p, index) => {
    const imageUrl = gallerySrcs[index % gallerySrcs.length];
    return {
      ...p,
      images: [{ url: imageUrl, name: p.name }],
    };
  });
}

export async function getShopProducts(): Promise<ShopProductsResult> {
  const merged = mergeProductsWithGalleryImages(BAKED_BITES_PRODUCTS);
  return {
    products: merged,
    configMissing: false,
    fetchError: null,
  };
}

import { BAKED_BITES_PRODUCTS } from "@/lib/baked-bites-catalog";
import { NotionProductClient } from "@/lib/notion-client";
import { getBakedBitesGalleryImages } from "@/lib/public-assets";
import {
  isSupabaseAdminConfigured,
  createAdminClient,
} from "@/lib/supabase/admin";
import { mapProductRow, type ProductRow } from "@/lib/products/map-product-row";
import { toShopProduct, type ShopProduct } from "@/lib/types/commerce";
import type { ProductCategory } from "@/lib/types/commerce";

export interface ShopProductsResult {
  products: ShopProduct[];
  configMissing: boolean;
  fetchError: string | null;
}

export interface ShopProductFilters {
  category: string | null;
  occasion: string | null;
  featuredOnly: boolean;
}

function mergeProductsWithGalleryImages(base: ShopProduct[]): ShopProduct[] {
  const gallerySrcs = getBakedBitesGalleryImages().map((entry) => entry.src);
  if (gallerySrcs.length === 0) {
    return base;
  }
  return base.map((product, index) => {
    const hasPhoto = product.images.some((image) => image.url.length > 0);
    if (hasPhoto) {
      return product;
    }
    const imageUrl = gallerySrcs[index % gallerySrcs.length];
    return {
      ...product,
      images: [{ url: imageUrl, name: product.name }],
    };
  });
}

function notionDatabaseId(raw: string): string {
  const compact = raw.replace(/-/g, "").trim();
  if (!/^[0-9a-fA-F]{32}$/.test(compact)) {
    return raw.trim();
  }
  return `${compact.slice(0, 8)}-${compact.slice(8, 12)}-${compact.slice(12, 16)}-${compact.slice(16, 20)}-${compact.slice(20)}`;
}

function readNotionConfig(): { token: string; databaseId: string } | null {
  const token = process.env.NOTION_INTEGRATION_TOKEN;
  const databaseId = process.env.NOTION_DATABASE_ID;
  if (!token || token.length === 0 || !databaseId || databaseId.length === 0) {
    return null;
  }
  return { token, databaseId: notionDatabaseId(databaseId) };
}

function staticCatalogueAsShopProducts(): ShopProduct[] {
  return BAKED_BITES_PRODUCTS;
}

function normalizeCategoryFilter(
  category: string | null
): ProductCategory | null {
  if (!category || category.length === 0) {
    return null;
  }
  const lower = category.toLowerCase();
  if (lower === "cakes" || lower === "cake") {
    return "cakes";
  }
  if (lower === "cupcakes" || lower === "cupcake") {
    return "cupcakes";
  }
  if (lower === "treats" || lower === "treat") {
    return "treats";
  }
  return null;
}

function filterStaticProducts(
  products: ShopProduct[],
  filters: ShopProductFilters
): ShopProduct[] {
  let result = products;
  const category = normalizeCategoryFilter(filters.category);
  if (category) {
    const label =
      category === "cakes"
        ? "Cakes"
        : category === "cupcakes"
          ? "Cupcakes"
          : "Treats";
    result = result.filter((p) => p.category === label);
  }
  if (filters.occasion && filters.occasion.length > 0) {
    const occasion = filters.occasion.toLowerCase();
    result = result.filter((p) =>
      p.occasionTags.some((tag) => tag.toLowerCase() === occasion)
    );
  }
  if (filters.featuredOnly) {
    result = result.filter((p) => p.isFeatured);
  }
  return result;
}

async function fetchProductsFromDb(
  filters: ShopProductFilters
): Promise<ShopProduct[]> {
  const supabase = createAdminClient();
  let query = supabase
    .from("products")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  const category = normalizeCategoryFilter(filters.category);
  if (category) {
    query = query.eq("category", category);
  }
  if (filters.featuredOnly) {
    query = query.eq("is_featured", true);
  }
  if (filters.occasion && filters.occasion.length > 0) {
    query = query.contains("occasion_tags", [filters.occasion.toLowerCase()]);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(`Failed to load products: ${error.message}`);
  }
  const rows = (data ?? []) as ProductRow[];
  return rows.map((row) => toShopProduct(mapProductRow(row)));
}

export async function getShopProducts(
  filters: ShopProductFilters | null
): Promise<ShopProductsResult> {
  const resolvedFilters: ShopProductFilters = filters ?? {
    category: null,
    occasion: null,
    featuredOnly: false,
  };

  const notion = readNotionConfig();
  if (notion !== null) {
    try {
      const client = new NotionProductClient(notion.token, notion.databaseId);
      const products = await client.queryProducts({
        category: resolvedFilters.category,
        occasion: resolvedFilters.occasion,
        featuredOnly: resolvedFilters.featuredOnly,
      });
      return {
        products: mergeProductsWithGalleryImages(products),
        configMissing: false,
        fetchError: null,
      };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Unknown Notion error";
      const merged = mergeProductsWithGalleryImages(staticCatalogueAsShopProducts());
      return {
        products: filterStaticProducts(merged, resolvedFilters),
        configMissing: false,
        fetchError: message,
      };
    }
  }

  if (!isSupabaseAdminConfigured()) {
    const merged = mergeProductsWithGalleryImages(staticCatalogueAsShopProducts());
    return {
      products: filterStaticProducts(merged, resolvedFilters),
      configMissing: true,
      fetchError: null,
    };
  }

  try {
    const products = await fetchProductsFromDb(resolvedFilters);
    return {
      products,
      configMissing: false,
      fetchError: null,
    };
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Unknown product fetch error";
    const merged = mergeProductsWithGalleryImages(staticCatalogueAsShopProducts());
    return {
      products: filterStaticProducts(merged, resolvedFilters),
      configMissing: false,
      fetchError: message,
    };
  }
}

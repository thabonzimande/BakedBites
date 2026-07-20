import type { Product, ProductCategory, ProductImage } from "@/lib/types/commerce";

interface ProductRow {
  id: string;
  slug: string;
  name: string;
  description: string;
  price_cents: number;
  category: ProductCategory;
  images: unknown;
  stock_count: number;
  low_stock_threshold: number;
  variants: Record<string, unknown> | null;
  occasion_tags: string[] | null;
  lead_time_hours: number;
  is_active: boolean;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

function parseImages(raw: unknown): ProductImage[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw
    .map((item) => {
      if (typeof item !== "object" || item === null) {
        return null;
      }
      const record = item as Record<string, unknown>;
      const url = typeof record.url === "string" ? record.url : "";
      const alt =
        typeof record.alt === "string"
          ? record.alt
          : typeof record.name === "string"
            ? record.name
            : "";
      if (url.length === 0) {
        return null;
      }
      return { url, alt };
    })
    .filter((img): img is ProductImage => img !== null);
}

export function mapProductRow(row: ProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    priceCents: row.price_cents,
    category: row.category,
    images: parseImages(row.images),
    stockCount: row.stock_count,
    lowStockThreshold: row.low_stock_threshold,
    variants: row.variants,
    occasionTags: row.occasion_tags ?? [],
    leadTimeHours: row.lead_time_hours,
    isActive: row.is_active,
    isFeatured: row.is_featured,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export type { ProductRow };

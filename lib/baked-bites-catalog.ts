import type { ShopProduct } from "@/lib/types/commerce";

/**
 * Static catalogue fallback when Supabase is not configured.
 * Product photos may be filled from gallery — see `lib/get-shop-products.ts`.
 */
export const BAKED_BITES_IMAGE_PLACEHOLDER = "/baked-bites/placeholder.svg";

function product(
  id: string,
  name: string,
  priceRand: number,
  description: string,
  category: string,
  imageUrl: string,
  isFeatured: boolean,
  leadTimeHours: number,
  occasionTags: string[]
): ShopProduct {
  return {
    id,
    slug: id,
    name,
    price: `R${priceRand}.00`,
    priceInCents: priceRand * 100,
    images: [{ url: imageUrl, name: name }],
    description,
    category,
    availability: "In Stock",
    stockCount: 99,
    lowStockThreshold: 3,
    leadTimeHours,
    isFeatured,
    occasionTags,
    createdOn: new Date().toISOString(),
  };
}

export const BAKED_BITES_PRODUCTS: ShopProduct[] = [
  product(
    "bb-001",
    "Celebration tier cake",
    850,
    "Buttercream finish with custom topper — swap this copy when real products load.",
    "Cakes",
    BAKED_BITES_IMAGE_PLACEHOLDER,
    true,
    48,
    ["birthday", "wedding", "custom"]
  ),
  product(
    "bb-002",
    "Chocolate drip cake",
    620,
    "Rich ganache drip with macaron accents (sample listing for client review).",
    "Cakes",
    BAKED_BITES_IMAGE_PLACEHOLDER,
    true,
    24,
    ["birthday", "just_because"]
  ),
  product(
    "bb-003",
    "Cupcake box (12)",
    380,
    "Assorted flavours — perfect for office treats and parties.",
    "Cupcakes",
    BAKED_BITES_IMAGE_PLACEHOLDER,
    false,
    12,
    ["corporate", "birthday", "just_because"]
  ),
  product(
    "bb-004",
    "Vanilla & berry naked cake",
    720,
    "Semi-naked style with seasonal berries.",
    "Cakes",
    BAKED_BITES_IMAGE_PLACEHOLDER,
    true,
    48,
    ["wedding", "baby_shower", "birthday"]
  ),
  product(
    "bb-005",
    "Custom sheet cake",
    480,
    "Feeds a crowd — message us for sizes and flavours.",
    "Cakes",
    BAKED_BITES_IMAGE_PLACEHOLDER,
    false,
    24,
    ["corporate", "birthday", "custom"]
  ),
  product(
    "bb-006",
    "Macaron gift box",
    295,
    "Twelve hand-filled macarons in a ribboned box.",
    "Treats",
    BAKED_BITES_IMAGE_PLACEHOLDER,
    false,
    0,
    ["just_because", "corporate"]
  ),
];

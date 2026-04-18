import type { ShopProduct } from "@/lib/types/notion";

/**
 * Static catalogue for Baked Bites. Product photos are filled from
 * `public/baked-bites/gallery/` automatically — see `lib/get-shop-products.ts`.
 */
export const BAKED_BITES_IMAGE_PLACEHOLDER = "/baked-bites/placeholder.svg";

function product(
  id: string,
  name: string,
  priceRand: number,
  description: string,
  category: string,
  imageUrl: string,
  isFeatured: boolean
): ShopProduct {
  return {
    id,
    name,
    price: `R${priceRand}.00`,
    priceInCents: priceRand * 100,
    images: [{ url: imageUrl, name: name }],
    description,
    category,
    availability: "In Stock",
    isFeatured,
    occasionTags: [],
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
    true
  ),
  product(
    "bb-002",
    "Chocolate drip cake",
    620,
    "Rich ganache drip with macaron accents (sample listing for client review).",
    "Cakes",
    BAKED_BITES_IMAGE_PLACEHOLDER,
    true
  ),
  product(
    "bb-003",
    "Cupcake box (12)",
    380,
    "Assorted flavours — perfect for office treats and parties.",
    "Cupcakes",
    BAKED_BITES_IMAGE_PLACEHOLDER,
    false
  ),
  product(
    "bb-004",
    "Vanilla & berry naked cake",
    720,
    "Semi-naked style with seasonal berries.",
    "Cakes",
    BAKED_BITES_IMAGE_PLACEHOLDER,
    true
  ),
  product(
    "bb-005",
    "Custom sheet cake",
    480,
    "Feeds a crowd — message us for sizes and flavours.",
    "Cakes",
    BAKED_BITES_IMAGE_PLACEHOLDER,
    false
  ),
  product(
    "bb-006",
    "Macaron gift box",
    295,
    "Twelve hand-filled macarons in a ribboned box.",
    "Treats",
    BAKED_BITES_IMAGE_PLACEHOLDER,
    false
  ),
];

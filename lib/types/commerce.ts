/** Commerce domain types — DB-backed storefront. */

export type ProductCategory = "cakes" | "cupcakes" | "treats";

export type OrderStatus =
  | "pending_payment"
  | "paid"
  | "received"
  | "baking"
  | "ready"
  | "completed"
  | "cancelled"
  | "payment_failed";

export type FulfillmentType = "collection" | "delivery";

export interface ProductImage {
  url: string;
  alt: string;
  /** Legacy alias used by existing UI components */
  name?: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  description: string;
  priceCents: number;
  category: ProductCategory;
  images: ProductImage[];
  stockCount: number;
  lowStockThreshold: number;
  variants: Record<string, unknown> | null;
  occasionTags: string[];
  leadTimeHours: number;
  isActive: boolean;
  isFeatured: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * Shop-facing product shape kept compatible with existing components
 * (formerly Notion-shaped). Prefer `Product` for new server code.
 */
export interface ShopProduct {
  id: string;
  slug: string;
  name: string;
  price: string;
  priceInCents: number;
  images: Array<{ url: string; name: string }>;
  description: string;
  category: string;
  availability: "In Stock" | "Out of Stock";
  stockCount: number;
  lowStockThreshold: number;
  leadTimeHours: number;
  isFeatured: boolean;
  occasionTags: string[];
  createdOn: string;
}

export interface CartItem {
  id: string;
  name: string;
  price: string;
  quantity: number;
  priceInCents: number;
  image?: string;
  stockCount?: number;
  leadTimeHours?: number;
}

export interface OrderLineInput {
  productId: string;
  quantity: number;
}

export interface CreateCheckoutInput {
  items: OrderLineInput[];
  customerName: string;
  email: string;
  phone: string;
  fulfillmentType: FulfillmentType;
  deliveryAddress: string | null;
  preferredFulfillmentAt: string;
  notes: string;
  deliveryArea: string | null;
}

export interface OrderRecord {
  id: string;
  publicToken: string;
  status: OrderStatus;
  fulfillmentType: FulfillmentType;
  customerName: string;
  email: string;
  phone: string;
  deliveryAddress: string | null;
  preferredFulfillmentAt: string | null;
  notes: string;
  subtotalCents: number;
  deliveryFeeCents: number;
  totalCents: number;
  paymentProvider: string;
  paymentReference: string;
  providerPaymentId: string | null;
  providerCheckoutId: string | null;
  paidAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItemRecord {
  id: string;
  orderId: string;
  productId: string;
  productNameSnapshot: string;
  unitPriceCents: number;
  quantity: number;
  variantSnapshot: Record<string, unknown> | null;
}

export const ALLOWED_ORDER_STATUS_TRANSITIONS: Record<
  OrderStatus,
  readonly OrderStatus[]
> = {
  pending_payment: ["paid", "payment_failed", "cancelled"],
  payment_failed: ["pending_payment", "cancelled"],
  paid: ["received", "cancelled"],
  received: ["baking", "cancelled"],
  baking: ["ready", "cancelled"],
  ready: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

export function formatZarFromCents(cents: number): string {
  return `R${(cents / 100).toFixed(2)}`;
}

export function toShopProduct(product: Product): ShopProduct {
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    price: formatZarFromCents(product.priceCents),
    priceInCents: product.priceCents,
    images: product.images.map((img) => ({
      url: img.url,
      name: img.alt.length > 0 ? img.alt : product.name,
    })),
    description: product.description,
    category: capitalizeCategory(product.category),
    availability: product.stockCount > 0 ? "In Stock" : "Out of Stock",
    stockCount: product.stockCount,
    lowStockThreshold: product.lowStockThreshold,
    leadTimeHours: product.leadTimeHours,
    isFeatured: product.isFeatured,
    occasionTags: product.occasionTags,
    createdOn: product.createdAt,
  };
}

function capitalizeCategory(category: ProductCategory): string {
  if (category === "cakes") return "Cakes";
  if (category === "cupcakes") return "Cupcakes";
  return "Treats";
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

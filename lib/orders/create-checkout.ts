import { z } from "zod";
import {
  createAdminClient,
  isSupabaseAdminConfigured,
} from "@/lib/supabase/admin";
import { mapProductRow, type ProductRow } from "@/lib/products/map-product-row";
import { computeDeliveryFeeCents } from "@/lib/checkout/delivery";
import {
  getMaxLeadTimeHours,
  isPreferredTimeSatisfyingLeadTime,
  parsePreferredFulfillmentAt,
} from "@/lib/checkout/lead-time";
import {
  createYocoCheckout,
  generateOrderReference,
  generatePublicToken,
} from "@/lib/yoco-payment";
import type { Product } from "@/lib/types/commerce";

const lineItemSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.number().int().positive(),
});

export const createCheckoutSchema = z.object({
  items: z.array(lineItemSchema).min(1),
  customerName: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().min(7).max(40),
  fulfillmentType: z.enum(["collection", "delivery"]),
  deliveryAddress: z.string().trim().max(500).nullable(),
  deliveryArea: z.string().trim().max(120).nullable(),
  preferredDate: z.string().min(1),
  preferredTime: z.string().min(1),
  notes: z.string().trim().max(2000),
  paymentMode: z.enum(["yoco", "bank_transfer"]),
  receiveMethod: z.enum(["pickup", "local_delivery", "international"]),
  paymentChoice: z.enum(["yoco", "international", "bank_transfer"]),
});

export type CreateCheckoutPayload = z.infer<typeof createCheckoutSchema>;

export interface CreateCheckoutResult {
  success: boolean;
  redirectUrl?: string;
  publicToken?: string;
  paymentReference?: string;
  error?: string;
}

function getAppOrigin(): string {
  const origin = process.env.NEXT_PUBLIC_APP_URL;
  if (!origin || origin.length === 0) {
    throw new Error("NEXT_PUBLIC_APP_URL is not configured");
  }
  return origin.replace(/\/$/, "");
}

async function loadProductsByIds(ids: string[]): Promise<Product[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .in("id", ids)
    .eq("is_active", true);

  if (error) {
    throw new Error(`Failed to load products for checkout: ${error.message}`);
  }

  return ((data ?? []) as ProductRow[]).map(mapProductRow);
}

export async function createCheckoutOrder(
  raw: CreateCheckoutPayload
): Promise<CreateCheckoutResult> {
  if (!isSupabaseAdminConfigured()) {
    return {
      success: false,
      error: "Commerce database is not configured.",
    };
  }

  const parsed = createCheckoutSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.errors[0]?.message ?? "Invalid checkout data",
    };
  }

  const input = parsed.data;

  if (input.fulfillmentType === "delivery" && input.receiveMethod !== "international") {
    const address = input.deliveryAddress ?? "";
    if (address.length === 0 && !(input.deliveryArea && input.deliveryArea.length > 0)) {
      return {
        success: false,
        error: "Delivery address or area is required for delivery.",
      };
    }
  }

  let preferredAt: Date;
  try {
    preferredAt = parsePreferredFulfillmentAt(
      input.preferredDate,
      input.preferredTime
    );
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Invalid preferred time",
    };
  }

  const productIds = input.items.map((item) => item.productId);
  const products = await loadProductsByIds(productIds);
  const productMap = new Map(products.map((p) => [p.id, p]));

  for (const item of input.items) {
    const product = productMap.get(item.productId);
    if (!product) {
      return {
        success: false,
        error: "One or more products are unavailable.",
      };
    }
    if (product.stockCount < item.quantity) {
      return {
        success: false,
        error: `Insufficient stock for ${product.name}. Only ${product.stockCount} left.`,
      };
    }
  }

  const leadTimes = input.items.map((item) => {
    const product = productMap.get(item.productId);
    if (!product) {
      throw new Error("Product missing after stock check");
    }
    return product.leadTimeHours;
  });
  const maxLead = getMaxLeadTimeHours(leadTimes);
  if (
    !isPreferredTimeSatisfyingLeadTime({
      preferredAt,
      now: new Date(),
      maxLeadTimeHours: maxLead,
    })
  ) {
    return {
      success: false,
      error: `Preferred time must be at least ${maxLead} hours from now due to bake lead time.`,
    };
  }

  let deliveryFeeCents = 0;
  try {
    deliveryFeeCents =
      input.receiveMethod === "international"
        ? 0
        : computeDeliveryFeeCents({
            fulfillmentType: input.fulfillmentType,
            deliveryArea: input.deliveryArea,
          });
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Delivery fee error",
    };
  }

  const subtotalCents = input.items.reduce((sum, item) => {
    const product = productMap.get(item.productId);
    if (!product) {
      throw new Error("Product missing when computing subtotal");
    }
    return sum + product.priceCents * item.quantity;
  }, 0);

  const totalCents = subtotalCents + deliveryFeeCents;
  const paymentReference = generateOrderReference();
  const publicToken = generatePublicToken();

  const deliveryAddress =
    input.fulfillmentType === "delivery"
      ? input.deliveryAddress && input.deliveryAddress.length > 0
        ? input.deliveryAddress
        : input.deliveryArea
      : null;

  const supabase = createAdminClient();
  const { data: orderRow, error: orderError } = await supabase
    .from("orders")
    .insert({
      public_token: publicToken,
      status: "pending_payment",
      fulfillment_type: input.fulfillmentType,
      customer_name: input.customerName,
      email: input.email,
      phone: input.phone,
      delivery_address: deliveryAddress,
      preferred_fulfillment_at: preferredAt.toISOString(),
      notes: input.notes,
      subtotal_cents: subtotalCents,
      delivery_fee_cents: deliveryFeeCents,
      total_cents: totalCents,
      payment_provider: input.paymentMode === "bank_transfer" ? "bank_transfer" : "yoco",
      payment_reference: paymentReference,
    })
    .select("*")
    .single();

  if (orderError || !orderRow) {
    return {
      success: false,
      error: orderError?.message ?? "Failed to create order",
    };
  }

  const orderId = orderRow.id as string;
  const lineRows = input.items.map((item) => {
    const product = productMap.get(item.productId);
    if (!product) {
      throw new Error("Product missing when inserting line items");
    }
    return {
      order_id: orderId,
      product_id: product.id,
      product_name_snapshot: product.name,
      unit_price_cents: product.priceCents,
      quantity: item.quantity,
      variant_snapshot: null,
    };
  });

  const { error: itemsError } = await supabase
    .from("order_items")
    .insert(lineRows);

  if (itemsError) {
    await supabase.from("orders").delete().eq("id", orderId);
    return {
      success: false,
      error: `Failed to create order items: ${itemsError.message}`,
    };
  }

  if (input.paymentMode === "bank_transfer") {
    return {
      success: true,
      publicToken,
      paymentReference,
    };
  }

  const origin = getAppOrigin();
  try {
    const checkout = await createYocoCheckout({
      amountCents: totalCents,
      successUrl: `${origin}/order/${publicToken}?paid=1`,
      cancelUrl: `${origin}/order/${publicToken}?cancelled=1`,
      failureUrl: `${origin}/order/${publicToken}?failed=1`,
      externalId: paymentReference,
      metadata: {
        paymentReference,
        publicToken,
        orderId,
      },
      idempotencyKey: paymentReference,
    });

    await supabase
      .from("orders")
      .update({ provider_checkout_id: checkout.id })
      .eq("id", orderId);

    return {
      success: true,
      redirectUrl: checkout.redirectUrl,
      publicToken,
      paymentReference,
    };
  } catch (err: unknown) {
    await supabase
      .from("orders")
      .update({ status: "payment_failed" })
      .eq("id", orderId);
    return {
      success: false,
      error: err instanceof Error ? err.message : "Payment session failed",
    };
  }
}

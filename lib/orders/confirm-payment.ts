import { createAdminClient } from "@/lib/supabase/admin";
import type { OrderRecord, OrderStatus } from "@/lib/types/commerce";

interface OrderRow {
  id: string;
  public_token: string;
  status: OrderStatus;
  fulfillment_type: "collection" | "delivery";
  customer_name: string;
  email: string;
  phone: string;
  delivery_address: string | null;
  preferred_fulfillment_at: string | null;
  notes: string;
  subtotal_cents: number;
  delivery_fee_cents: number;
  total_cents: number;
  payment_provider: string;
  payment_reference: string;
  provider_payment_id: string | null;
  provider_checkout_id: string | null;
  paid_at: string | null;
  created_at: string;
  updated_at: string;
}

export function mapOrderRow(row: OrderRow): OrderRecord {
  return {
    id: row.id,
    publicToken: row.public_token,
    status: row.status,
    fulfillmentType: row.fulfillment_type,
    customerName: row.customer_name,
    email: row.email,
    phone: row.phone,
    deliveryAddress: row.delivery_address,
    preferredFulfillmentAt: row.preferred_fulfillment_at,
    notes: row.notes,
    subtotalCents: row.subtotal_cents,
    deliveryFeeCents: row.delivery_fee_cents,
    totalCents: row.total_cents,
    paymentProvider: row.payment_provider,
    paymentReference: row.payment_reference,
    providerPaymentId: row.provider_payment_id,
    providerCheckoutId: row.provider_checkout_id,
    paidAt: row.paid_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function getOrderByPublicToken(
  token: string
): Promise<OrderRecord | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("public_token", token)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load order: ${error.message}`);
  }
  if (!data) {
    return null;
  }
  return mapOrderRow(data as OrderRow);
}

export async function getOrderItems(orderId: string): Promise<
  Array<{
    productNameSnapshot: string;
    unitPriceCents: number;
    quantity: number;
  }>
> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("order_items")
    .select("product_name_snapshot, unit_price_cents, quantity")
    .eq("order_id", orderId);

  if (error) {
    throw new Error(`Failed to load order items: ${error.message}`);
  }

  return (data ?? []).map((row) => ({
    productNameSnapshot: row.product_name_snapshot as string,
    unitPriceCents: row.unit_price_cents as number,
    quantity: row.quantity as number,
  }));
}

/**
 * Idempotent payment confirmation via Postgres function.
 */
export async function confirmOrderPayment(params: {
  paymentReference: string;
  providerPaymentId: string | null;
}): Promise<OrderRecord> {
  const supabase = createAdminClient();
  const { data, error } = await supabase.rpc("confirm_order_payment", {
    p_payment_reference: params.paymentReference,
    p_provider_payment_id: params.providerPaymentId,
  });

  if (error) {
    throw new Error(`Payment confirmation failed: ${error.message}`);
  }

  if (!data) {
    throw new Error("Payment confirmation returned no order");
  }

  return mapOrderRow(data as OrderRow);
}

export async function markOrderPaymentFailed(
  paymentReference: string
): Promise<void> {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("orders")
    .update({ status: "payment_failed" })
    .eq("payment_reference", paymentReference)
    .eq("status", "pending_payment");

  if (error) {
    throw new Error(`Failed to mark payment failed: ${error.message}`);
  }
}

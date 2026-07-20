"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  ALLOWED_ORDER_STATUS_TRANSITIONS,
  type OrderStatus,
} from "@/lib/types/commerce";

function isAdminEmailAllowed(email: string | undefined): boolean {
  if (!email) {
    return false;
  }
  const raw = process.env.ADMIN_EMAILS ?? "";
  const allowed = raw
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter((entry) => entry.length > 0);
  return allowed.includes(email.toLowerCase());
}

async function requireAdmin(): Promise<void> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || !isAdminEmailAllowed(user.email)) {
    throw new Error("Unauthorized");
  }
}

const statusSchema = z.object({
  orderId: z.string().uuid(),
  status: z.enum([
    "pending_payment",
    "paid",
    "received",
    "baking",
    "ready",
    "completed",
    "cancelled",
    "payment_failed",
  ]),
});

export async function updateOrderStatusAction(input: {
  orderId: string;
  status: OrderStatus;
}): Promise<{ success: boolean; error?: string }> {
  try {
    await requireAdmin();
  } catch {
    return { success: false, error: "Unauthorized" };
  }

  const parsed = statusSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Invalid status update" };
  }

  const admin = createAdminClient();
  const { data: current, error: loadError } = await admin
    .from("orders")
    .select("status, payment_reference")
    .eq("id", parsed.data.orderId)
    .single();

  if (loadError || !current) {
    return { success: false, error: loadError?.message ?? "Order not found" };
  }

  const fromStatus = current.status as OrderStatus;
  const allowed = ALLOWED_ORDER_STATUS_TRANSITIONS[fromStatus];
  if (!allowed.includes(parsed.data.status)) {
    return {
      success: false,
      error: `Cannot move from ${fromStatus} to ${parsed.data.status}`,
    };
  }

  // Marking paid via admin (e.g. bank transfer) must decrement stock
  if (parsed.data.status === "paid" && fromStatus === "pending_payment") {
    const { error: rpcError } = await admin.rpc("confirm_order_payment", {
      p_payment_reference: current.payment_reference,
      p_provider_payment_id: null,
    });
    if (rpcError) {
      return { success: false, error: rpcError.message };
    }
    return { success: true };
  }

  const { error } = await admin
    .from("orders")
    .update({ status: parsed.data.status })
    .eq("id", parsed.data.orderId);

  if (error) {
    return { success: false, error: error.message };
  }
  return { success: true };
}

const productUpdateSchema = z.object({
  productId: z.string().uuid(),
  stockCount: z.number().int().min(0),
  priceCents: z.number().int().positive(),
  isActive: z.boolean(),
});

export async function updateProductAdminAction(input: {
  productId: string;
  stockCount: number;
  priceCents: number;
  isActive: boolean;
}): Promise<{ success: boolean; error?: string }> {
  try {
    await requireAdmin();
  } catch {
    return { success: false, error: "Unauthorized" };
  }

  const parsed = productUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Invalid product update" };
  }

  const admin = createAdminClient();
  const { error } = await admin
    .from("products")
    .update({
      stock_count: parsed.data.stockCount,
      price_cents: parsed.data.priceCents,
      is_active: parsed.data.isActive,
    })
    .eq("id", parsed.data.productId);

  if (error) {
    return { success: false, error: error.message };
  }
  return { success: true };
}

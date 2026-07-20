import Link from "next/link";
import {
  getOrderByPublicToken,
  getOrderItems,
} from "@/lib/orders/confirm-payment";
import { formatZarFromCents, type OrderStatus } from "@/lib/types/commerce";
import { isSupabaseAdminConfigured } from "@/lib/supabase/admin";

interface OrderPageProps {
  params: { token: string };
  searchParams: { paid?: string; cancelled?: string; failed?: string };
}

function statusTone(status: OrderStatus): string {
  if (status === "paid" || status === "completed" || status === "ready") {
    return "bg-pastel-peach text-deep-chocolate";
  }
  if (status === "payment_failed" || status === "cancelled") {
    return "bg-muted text-muted-foreground";
  }
  return "bg-soft-buttercream text-deep-chocolate border border-border/70";
}

export default async function OrderConfirmationPage({
  params,
  searchParams,
}: OrderPageProps): Promise<React.ReactNode> {
  if (!isSupabaseAdminConfigured()) {
    return (
      <div className="professional-gradient-bg px-4 py-16">
        <div className="mx-auto max-w-lg rounded-2xl border border-border/60 bg-white/80 p-8 text-center shadow-sm">
          <h1 className="display-heading text-[2rem]">Order</h1>
          <p className="mt-4 text-muted-foreground">
            Order lookup is unavailable until the store database is configured.
          </p>
          <Link
            href="/shop"
            className="focus-ring mt-6 inline-flex rounded-full bg-caramel-gold px-5 py-2.5 text-sm font-medium text-white"
          >
            Back to shop
          </Link>
        </div>
      </div>
    );
  }

  const order = await getOrderByPublicToken(params.token);
  if (!order) {
    return (
      <div className="professional-gradient-bg px-4 py-16">
        <div className="mx-auto max-w-lg rounded-2xl border border-border/60 bg-white/80 p-8 text-center shadow-sm">
          <h1 className="display-heading text-[2rem]">Order not found</h1>
          <p className="mt-4 text-muted-foreground">
            Check the link from your email or contact us with your payment
            reference.
          </p>
          <Link
            href="/contact"
            className="mt-6 inline-block text-caramel-gold underline"
          >
            Contact
          </Link>
        </div>
      </div>
    );
  }

  const items = await getOrderItems(order.id);
  const banner =
    searchParams.cancelled === "1"
      ? "Payment was cancelled. Your order is still pending — you can try again from the shop."
      : searchParams.failed === "1"
        ? "Payment failed. Stock was not reserved. Please try again or choose bank transfer."
        : searchParams.paid === "1" && order.status === "pending_payment"
          ? "Thanks — we're confirming your payment. This page will update once the bank confirms."
          : order.status === "paid"
            ? "Payment received. We'll start preparing your order soon."
            : null;

  return (
    <div className="professional-gradient-bg min-h-[70vh] px-4 py-12 md:py-16">
      <div className="mx-auto max-w-lg">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.18em] text-caramel-gold">
          Baked Bites
        </p>
        <h1 className="display-heading mt-2 text-center">Your order</h1>

        <div className="mt-8 overflow-hidden rounded-2xl border border-border/60 bg-white/90 shadow-[0_12px_32px_hsl(25_15%_40%/0.08)]">
          {banner !== null ? (
            <p className="border-b border-border/50 bg-pastel-peach/55 px-5 py-3.5 text-sm text-deep-chocolate">
              {banner}
            </p>
          ) : null}

          <div className="space-y-4 px-5 py-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span
                className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusTone(order.status)}`}
              >
                {order.status.replace(/_/g, " ")}
              </span>
              <p className="font-mono text-xs text-muted-foreground">
                {order.paymentReference}
              </p>
            </div>

            <div>
              <p className="text-sm font-medium text-deep-chocolate">
                {order.customerName}
              </p>
              <p className="text-xs text-muted-foreground">
                {order.email} · {order.phone}
              </p>
            </div>

            <ul className="space-y-3 border-t border-border/60 pt-4">
              {items.map((item, index) => (
                <li
                  key={`${item.productNameSnapshot}-${index}`}
                  className="flex justify-between gap-4 text-sm"
                >
                  <span className="text-deep-chocolate">
                    {item.productNameSnapshot}
                    <span className="text-muted-foreground">
                      {" "}
                      × {item.quantity}
                    </span>
                  </span>
                  <span className="shrink-0 font-medium tabular-nums text-caramel-gold">
                    {formatZarFromCents(item.unitPriceCents * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="space-y-1.5 border-t border-border/60 pt-4 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span className="tabular-nums">
                  {formatZarFromCents(order.subtotalCents)}
                </span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Delivery</span>
                <span className="tabular-nums">
                  {formatZarFromCents(order.deliveryFeeCents)}
                </span>
              </div>
              <div className="flex justify-between pt-1 font-semibold text-deep-chocolate">
                <span>Total</span>
                <span className="font-serif text-lg tabular-nums text-caramel-gold">
                  {formatZarFromCents(order.totalCents)}
                </span>
              </div>
            </div>

            <div className="rounded-xl bg-soft-buttercream/80 px-4 py-3 text-sm text-muted-foreground">
              <p>
                {order.fulfillmentType === "collection"
                  ? "Collection"
                  : `Delivery · ${order.deliveryAddress ?? "—"}`}
              </p>
              {order.preferredFulfillmentAt !== null ? (
                <p className="mt-1">
                  Preferred:{" "}
                  {new Date(order.preferredFulfillmentAt).toLocaleString(
                    "en-ZA"
                  )}
                </p>
              ) : null}
              {order.notes.length > 0 ? (
                <p className="mt-1">Notes: {order.notes}</p>
              ) : null}
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/shop"
            className="focus-ring inline-flex rounded-full bg-caramel-gold px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-caramel-gold/90"
          >
            Continue shopping
          </Link>
          <Link
            href="/contact"
            className="focus-ring inline-flex rounded-full border border-border bg-white/80 px-5 py-2.5 text-sm font-medium text-deep-chocolate hover:bg-pastel-peach/40"
          >
            Need help?
          </Link>
        </div>
      </div>
    </div>
  );
}

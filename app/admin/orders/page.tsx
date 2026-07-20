import Link from "next/link";
import { createAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/admin";
import { formatZarFromCents, type OrderStatus } from "@/lib/types/commerce";
import { AdminOrderStatusForm } from "@/components/admin-order-status-form";

interface AdminOrdersPageProps {
  searchParams: { status?: string };
}

function statusBadgeClass(status: OrderStatus): string {
  if (status === "paid" || status === "ready" || status === "completed") {
    return "bg-pastel-peach text-deep-chocolate";
  }
  if (status === "baking" || status === "received") {
    return "bg-caramel-gold/15 text-caramel-gold";
  }
  if (status === "payment_failed" || status === "cancelled") {
    return "bg-muted text-muted-foreground";
  }
  return "bg-soft-buttercream text-deep-chocolate border border-border/70";
}

export default async function AdminOrdersPage({
  searchParams,
}: AdminOrdersPageProps): Promise<React.ReactNode> {
  if (!isSupabaseAdminConfigured()) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-white/70 p-8 text-center text-muted-foreground">
        Configure Supabase env vars to manage orders.
      </div>
    );
  }

  const statusFilter =
    typeof searchParams.status === "string" && searchParams.status.length > 0
      ? searchParams.status
      : null;

  const admin = createAdminClient();
  let query = admin
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  if (statusFilter) {
    query = query.eq("status", statusFilter);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(`Failed to load orders: ${error.message}`);
  }

  const statuses: OrderStatus[] = [
    "pending_payment",
    "paid",
    "received",
    "baking",
    "ready",
    "completed",
    "cancelled",
    "payment_failed",
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="display-heading text-[2.25rem]">Orders</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Fulfill paid orders and update kitchen status.
        </p>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        <Link
          href="/admin/orders"
          className={`filter-chip focus-ring ${
            statusFilter === null
              ? "bg-caramel-gold text-white"
              : "border border-border/80 bg-white text-deep-chocolate hover:bg-pastel-peach/40"
          }`}
        >
          All
        </Link>
        {statuses.map((status) => (
          <Link
            key={status}
            href={`/admin/orders?status=${status}`}
            className={`filter-chip focus-ring capitalize ${
              statusFilter === status
                ? "bg-caramel-gold text-white"
                : "border border-border/80 bg-white text-deep-chocolate hover:bg-pastel-peach/40"
            }`}
          >
            {status.replace(/_/g, " ")}
          </Link>
        ))}
      </div>

      {(data ?? []).length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-white/70 px-6 py-14 text-center">
          <p className="font-serif text-xl text-deep-chocolate">No orders yet</p>
          <p className="mt-2 text-sm text-muted-foreground">
            New checkouts will appear here.
          </p>
        </div>
      ) : (
        <ul className="space-y-4">
          {(data ?? []).map((row) => {
            const status = row.status as OrderStatus;
            return (
              <li
                key={row.id as string}
                className="rounded-2xl border border-border/60 bg-white/90 p-4 shadow-sm md:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${statusBadgeClass(status)}`}
                      >
                        {status.replace(/_/g, " ")}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        {new Date(row.created_at as string).toLocaleString(
                          "en-ZA"
                        )}
                      </span>
                    </div>
                    <p className="font-medium text-deep-chocolate">
                      {row.customer_name as string}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {row.email as string} · {row.phone as string}
                    </p>
                    <p className="font-mono text-xs text-deep-chocolate/80">
                      {row.payment_reference as string}
                    </p>
                    <p className="text-sm">
                      <span className="font-semibold text-caramel-gold">
                        {formatZarFromCents(row.total_cents as number)}
                      </span>
                      <span className="text-muted-foreground">
                        {" "}
                        · {String(row.fulfillment_type)}
                      </span>
                    </p>
                  </div>
                  <AdminOrderStatusForm
                    orderId={row.id as string}
                    currentStatus={status}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

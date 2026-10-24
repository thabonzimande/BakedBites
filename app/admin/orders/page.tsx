import Link from "next/link";
import { createAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/admin";
import { formatZarFromCents, type OrderStatus } from "@/lib/types/commerce";
import { AdminOrderStatusForm } from "@/components/admin-order-status-form";

interface AdminOrdersPageProps {
  searchParams: { status?: string };
}

function statusBadgeClass(status: OrderStatus): string {
  if (status === "paid" || status === "ready" || status === "completed") {
    return "bg-success-soft text-success";
  }
  if (status === "baking" || status === "received") {
    return "bg-bb-blush text-bb-ink";
  }
  if (status === "payment_failed" || status === "cancelled") {
    return "bg-muted text-muted-foreground";
  }
  return "border border-input bg-card text-bb-ink";
}

export default async function AdminOrdersPage({
  searchParams,
}: AdminOrdersPageProps): Promise<React.ReactNode> {
  if (!isSupabaseAdminConfigured()) {
    return (
      <div className="rounded-lg border border-dashed border-input bg-card p-8 text-center text-muted-foreground">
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
        <h1 className="font-heading text-display-md font-semibold text-bb-ink">Orders</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Fulfill paid orders and update kitchen status.
        </p>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        <Link
          href="/admin/orders"
          className={`filter-chip focus-ring ${
            statusFilter === null
              ? "border-bb-ink bg-bb-ink text-bb-cream"
              : "bg-card text-bb-ink hover:bg-muted"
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
                ? "border-bb-ink bg-bb-ink text-bb-cream"
                : "bg-card text-bb-ink hover:bg-muted"
            }`}
          >
            {status.replace(/_/g, " ")}
          </Link>
        ))}
      </div>

      {(data ?? []).length === 0 ? (
        <div className="rounded-lg border border-dashed border-input bg-card px-6 py-14 text-center">
          <p className="font-heading text-xl font-semibold text-bb-ink">No orders yet</p>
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
                className="rounded-lg border border-border bg-card p-4 md:p-5"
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
                    <p className="font-medium text-bb-ink">
                      {row.customer_name as string}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {row.email as string} · {row.phone as string}
                    </p>
                    <p className="font-mono text-xs text-bb-ink">
                      {row.payment_reference as string}
                    </p>
                    <p className="text-sm">
                      <span className="font-semibold text-bb-ink-pink">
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

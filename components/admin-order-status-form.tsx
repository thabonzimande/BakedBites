"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ALLOWED_ORDER_STATUS_TRANSITIONS,
  type OrderStatus,
} from "@/lib/types/commerce";
import { updateOrderStatusAction } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";

interface AdminOrderStatusFormProps {
  orderId: string;
  currentStatus: OrderStatus;
}

export function AdminOrderStatusForm({
  orderId,
  currentStatus,
}: AdminOrderStatusFormProps): React.ReactNode {
  const router = useRouter();
  const [status, setStatus] = useState<OrderStatus>(currentStatus);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const options = ALLOWED_ORDER_STATUS_TRANSITIONS[currentStatus];

  function handleSave(): void {
    setError(null);
    startTransition(async () => {
      const result = await updateOrderStatusAction({ orderId, status });
      if (!result.success) {
        setError(result.error ?? "Update failed");
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="flex min-w-[10rem] flex-col gap-2 rounded-md border border-border bg-muted p-3">
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
        Update status
      </p>
      {options.length > 0 ? (
        <>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as OrderStatus)}
            className="focus-ring rounded-md border border-input bg-card px-2 py-1.5 text-sm capitalize"
          >
            <option value={currentStatus}>
              {currentStatus.replace(/_/g, " ")}
            </option>
            {options.map((option) => (
              <option key={option} value={option}>
                {option.replace(/_/g, " ")}
              </option>
            ))}
          </select>
          <Button
            type="button"
            size="sm"
            disabled={pending || status === currentStatus}
            onClick={handleSave}
          >
            {pending ? "Saving…" : "Update"}
          </Button>
        </>
      ) : (
        <p className="text-xs text-muted-foreground">No further transitions</p>
      )}
      {error !== null && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

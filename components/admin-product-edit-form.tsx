"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateProductAdminAction } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";

interface AdminProductEditFormProps {
  productId: string;
  stockCount: number;
  priceCents: number;
  isActive: boolean;
}

export function AdminProductEditForm({
  productId,
  stockCount,
  priceCents,
  isActive,
}: AdminProductEditFormProps): React.ReactNode {
  const router = useRouter();
  const [stock, setStock] = useState<number>(stockCount);
  const [price, setPrice] = useState<number>(priceCents);
  const [active, setActive] = useState<boolean>(isActive);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSave(): void {
    setError(null);
    startTransition(async () => {
      const result = await updateProductAdminAction({
        productId,
        stockCount: stock,
        priceCents: price,
        isActive: active,
      });
      if (!result.success) {
        setError(result.error ?? "Update failed");
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="flex min-w-[12rem] flex-col gap-2.5 rounded-md border border-border bg-muted p-3 text-sm">
      <label className="flex items-center justify-between gap-3">
        <span className="text-xs text-muted-foreground">Stock</span>
        <input
          type="number"
          min={0}
          value={stock}
          onChange={(e) => setStock(Number.parseInt(e.target.value, 10) || 0)}
          className="focus-ring w-24 rounded-md border border-input bg-card px-2 py-1.5 tabular-nums"
        />
      </label>
      <label className="flex items-center justify-between gap-3">
        <span className="text-xs text-muted-foreground">Price (cents)</span>
        <input
          type="number"
          min={1}
          value={price}
          onChange={(e) => setPrice(Number.parseInt(e.target.value, 10) || 0)}
          className="focus-ring w-28 rounded-md border border-input bg-card px-2 py-1.5 tabular-nums"
        />
      </label>
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={active}
          onChange={(e) => setActive(e.target.checked)}
          className="accent-bb-ink-pink"
        />
        <span className="text-xs text-bb-ink">Active on shop</span>
      </label>
      <Button
        type="button"
        size="sm"
        disabled={pending}
        onClick={handleSave}
      >
        {pending ? "Saving…" : "Save"}
      </Button>
      {error !== null && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

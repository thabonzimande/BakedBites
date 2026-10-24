import Link from "next/link";
import type { ReactNode } from "react";

export default function AdminLayout({
  children,
}: {
  children: ReactNode;
}): ReactNode {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-border bg-background">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4">
          <div>
            <Link
              href="/admin/orders"
              className="focus-ring rounded-sm font-heading text-2xl font-semibold text-bb-ink"
            >
              Baked Bites
            </Link>
            <p className="eyebrow text-[11px] text-muted-foreground">
              Kitchen admin
            </p>
          </div>
          <nav className="flex flex-wrap items-center gap-1 text-sm">
            <Link
              href="/admin/orders"
              className="focus-ring rounded-full px-3 py-1.5 text-bb-ink hover:bg-muted"
            >
              Orders
            </Link>
            <Link
              href="/admin/products"
              className="focus-ring rounded-full px-3 py-1.5 text-bb-ink hover:bg-muted"
            >
              Products
            </Link>
            <Link
              href="/"
              className="focus-ring rounded-full px-3 py-1.5 text-muted-foreground hover:bg-muted hover:text-bb-ink"
            >
              Storefront
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8 md:py-10">{children}</main>
    </div>
  );
}

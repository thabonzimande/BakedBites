import Link from "next/link";
import type { ReactNode } from "react";

export default function AdminLayout({
  children,
}: {
  children: ReactNode;
}): ReactNode {
  return (
    <div className="min-h-screen professional-gradient-bg">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-vanilla-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4">
          <div>
            <Link
              href="/admin/orders"
              className="font-heading text-2xl text-caramel-gold md:text-3xl"
            >
              Baked Bites
            </Link>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Kitchen admin
            </p>
          </div>
          <nav className="flex flex-wrap items-center gap-1 text-sm">
            <Link
              href="/admin/orders"
              className="focus-ring rounded-full px-3 py-1.5 text-deep-chocolate hover:bg-pastel-peach/50"
            >
              Orders
            </Link>
            <Link
              href="/admin/products"
              className="focus-ring rounded-full px-3 py-1.5 text-deep-chocolate hover:bg-pastel-peach/50"
            >
              Products
            </Link>
            <Link
              href="/"
              className="focus-ring rounded-full px-3 py-1.5 text-muted-foreground hover:bg-muted hover:text-deep-chocolate"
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

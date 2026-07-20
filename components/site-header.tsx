"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { CartButton } from "@/components/cart-button";
import { cn } from "@/lib/utils";

const NAV_LINKS: readonly { href: string; label: string }[] = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/shop", label: "Shop" },
  { href: "/gallery", label: "Gallery" },
  { href: "/how-to-order", label: "How to order" },
  { href: "/contact", label: "Contact" },
];

interface SiteHeaderProps {
  onCartClick: () => void;
}

export function SiteHeader({ onCartClick }: SiteHeaderProps): React.ReactNode {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-vanilla-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 md:py-4">
        <Link
          href="/"
          className="focus-ring font-heading text-2xl text-caramel-gold transition-transform duration-200 hover:scale-[1.02] md:text-3xl"
        >
          Baked Bites
        </Link>

        <nav className="hidden items-center gap-0.5 lg:flex">
          {NAV_LINKS.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "focus-ring rounded-full px-2.5 py-2 text-sm font-medium transition-colors duration-200",
                  isActive
                    ? "bg-pastel-peach text-deep-chocolate"
                    : "text-muted-foreground hover:bg-soft-buttercream hover:text-deep-chocolate"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <CartButton onClick={onCartClick} />
          <button
            type="button"
            className="rounded-full p-2 text-deep-chocolate hover:bg-muted lg:hidden"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen((open) => !open)}
          >
            {mobileOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <nav className="border-t border-border/60 bg-vanilla-white px-4 py-3 lg:hidden">
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={cn(
                      "block rounded-lg px-3 py-2.5 text-base font-medium",
                      isActive
                        ? "bg-primary/80 text-deep-chocolate"
                        : "text-deep-chocolate hover:bg-muted"
                    )}
                    onClick={() => setMobileOpen(false)}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}

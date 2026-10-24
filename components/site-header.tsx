"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { CartButton } from "@/components/cart-button";
import { Logo } from "@/components/brand/logo";
import { Sparkle } from "@/components/brand/sparkle";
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
    <header className="sticky top-0 z-40 border-b border-border bg-background">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2.5">
        <Link href="/" className="focus-ring shrink-0 rounded-full">
          <Logo
            className="h-11 w-11 rounded-full md:h-14 md:w-14"
            sizes="(min-width: 768px) 56px, 44px"
            priority
          />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "focus-ring group relative rounded-sm px-3 py-2 text-sm font-medium text-bb-ink",
                  "after:absolute after:inset-x-3 after:bottom-1 after:h-[3px] after:origin-left after:rounded-full after:transition-transform after:duration-ui after:ease-crisp",
                  isActive
                    ? "after:scale-x-100 after:bg-bb-hot"
                    : "after:scale-x-0 after:bg-bb-blush hover:after:scale-x-100"
                )}
              >
                {link.label}
                {isActive ? (
                  <Sparkle className="absolute -right-0.5 top-0.5 h-2.5 w-2.5 text-bb-hot" />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <CartButton onClick={onCartClick} />
          <button
            type="button"
            className="focus-ring rounded-full p-2 text-bb-ink hover:bg-muted lg:hidden"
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
        <nav className="border-t border-border bg-background px-4 py-3 lg:hidden">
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
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "focus-ring flex items-center gap-2 rounded-md px-3 py-2.5 text-base font-medium text-bb-ink",
                      isActive ? "bg-muted" : "hover:bg-muted"
                    )}
                    onClick={() => setMobileOpen(false)}
                  >
                    {isActive ? (
                      <Sparkle className="h-3 w-3 text-bb-hot" />
                    ) : null}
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

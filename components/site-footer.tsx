import Link from "next/link";
import { Instagram, Facebook } from "lucide-react";
import { TikTokIcon } from "@/components/icons/tiktok-icon";
import { FACEBOOK_URL, INSTAGRAM_URL, TIKTOK_URL } from "@/lib/social-links";

const FOOTER_LINKS: readonly { href: string; label: string }[] = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/shop", label: "Shop" },
  { href: "/gallery", label: "Gallery" },
  { href: "/how-to-order", label: "How to order" },
  { href: "/contact", label: "Contact" },
];

export function SiteFooter(): React.ReactNode {
  return (
    <footer className="border-t border-border/80 bg-primary/35">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="flex flex-col items-center gap-6 text-center md:flex-row md:justify-between md:text-left">
          <div>
            <p className="font-heading text-2xl text-caramel-gold">Baked Bites</p>
            <p className="mt-2 max-w-sm font-body text-sm text-muted-foreground">
              Handmade cakes and treats — sweetening celebrations across South
              Africa.
            </p>
          </div>
          <nav className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm">
            {FOOTER_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-deep-chocolate/80 hover:text-caramel-gold"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-white p-2.5 text-caramel-gold shadow-sm hover:bg-soft-buttercream"
              aria-label="Instagram"
            >
              <Instagram className="h-5 w-5" />
            </a>
            <a
              href={TIKTOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-white p-2.5 text-caramel-gold shadow-sm hover:bg-soft-buttercream"
              aria-label="TikTok"
            >
              <TikTokIcon className="h-5 w-5" />
            </a>
            <a
              href={FACEBOOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-white p-2.5 text-caramel-gold shadow-sm hover:bg-soft-buttercream"
              aria-label="Facebook"
            >
              <Facebook className="h-5 w-5" />
            </a>
          </div>
        </div>
        <p className="mt-10 text-center font-body text-xs text-muted-foreground">
          © {new Date().getFullYear()} Baked Bites. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

import Link from "next/link";
import { Instagram, Facebook } from "lucide-react";
import { TikTokIcon } from "@/components/icons/tiktok-icon";
import { Logo } from "@/components/brand/logo";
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

const ON_INK_FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bb-cream focus-visible:ring-offset-2 focus-visible:ring-offset-bb-ink";

const SOCIAL_CLASS = `${ON_INK_FOCUS} inline-flex h-10 w-10 items-center justify-center rounded-full border border-bb-blush/50 text-bb-cream hover:bg-bb-cream hover:text-bb-ink`;

export function SiteFooter(): React.ReactNode {
  return (
    <footer className="bg-bb-ink text-bb-cream">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 pb-10 pt-14 md:grid-cols-[1.4fr_1fr] md:gap-16">
        <div className="flex items-start gap-5">
          <Logo
            className="h-20 w-20 shrink-0 rounded-full md:h-24 md:w-24"
            sizes="96px"
            priority={false}
          />
          <div>
            <p className="font-heading text-display-sm font-semibold">
              Handmade cakes and treats
            </p>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-bb-blush">
              Sweetening celebrations across South Africa.
            </p>
            <div className="mt-5 flex items-center gap-2">
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={SOCIAL_CLASS}
                aria-label="Instagram"
              >
                <Instagram className="h-5 w-5" />
              </a>
              <a
                href={TIKTOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={SOCIAL_CLASS}
                aria-label="TikTok"
              >
                <TikTokIcon className="h-5 w-5" />
              </a>
              <a
                href={FACEBOOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={SOCIAL_CLASS}
                aria-label="Facebook"
              >
                <Facebook className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>
        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
            {FOOTER_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`${ON_INK_FOCUS} rounded-sm underline-offset-4 hover:text-bb-blush hover:underline`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-bb-blush/20">
        <p className="mx-auto max-w-6xl px-4 py-5 text-xs tracking-wide text-bb-blush">
          © {new Date().getFullYear()} Baked Bites. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

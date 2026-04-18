import Image from "next/image";
import Link from "next/link";
import { Instagram, Facebook } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FACEBOOK_URL, INSTAGRAM_URL, TIKTOK_URL } from "@/lib/social-links";
import { TikTokIcon } from "@/components/icons/tiktok-icon";

interface HeroSectionProps {
  backgroundSrc: string;
  portraitSrc: string | null;
}

export function HeroSection({
  backgroundSrc,
  portraitSrc,
}: HeroSectionProps): React.ReactNode {
  return (
    <section className="relative min-h-[min(85vh,720px)] w-full overflow-hidden">
      <Image
        src={backgroundSrc}
        alt=""
        fill
        className="object-cover"
        priority
        sizes="100vw"
      />
      <div className="baked-hero-overlay absolute inset-0" />
      <div className="relative z-10 mx-auto flex min-h-[min(85vh,720px)] max-w-6xl flex-col items-center justify-center gap-10 px-4 py-14 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
        <div className="glassmorphic-card w-full max-w-lg p-8 md:p-10 lg:flex-shrink-0">
          <h1 className="font-heading text-4xl text-deep-chocolate md:text-5xl">
            Baked Bites
          </h1>
          <p className="mt-4 font-serif text-lg text-muted-foreground md:text-xl">
            Custom cakes and sweet treats — made with love for birthdays,
            celebrations, and every moment worth savouring.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button
              asChild
              className="btn-3d rounded-full bg-caramel-gold px-8 text-white hover:bg-caramel-gold/90"
            >
              <Link href="/shop">Shop treats</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="rounded-full border-caramel-gold/50 bg-white/80 px-8 text-deep-chocolate hover:bg-soft-buttercream"
            >
              <Link href="/contact">Custom order</Link>
            </Button>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-border/50 pt-6">
            <span className="font-body text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Follow us
            </span>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-caramel-gold shadow-sm ring-1 ring-border/60 transition hover:bg-soft-buttercream hover:text-deep-chocolate"
              aria-label="Baked Bites on Instagram"
            >
              <Instagram className="h-5 w-5" strokeWidth={2} />
            </a>
            <a
              href={TIKTOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-caramel-gold shadow-sm ring-1 ring-border/60 transition hover:bg-soft-buttercream hover:text-deep-chocolate"
              aria-label="Baked Bites on TikTok"
            >
              <TikTokIcon className="h-5 w-5" />
            </a>
            <a
              href={FACEBOOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-caramel-gold shadow-sm ring-1 ring-border/60 transition hover:bg-soft-buttercream hover:text-deep-chocolate"
              aria-label="Baked Bites on Facebook"
            >
              <Facebook className="h-5 w-5" strokeWidth={2} />
            </a>
          </div>
        </div>

        {portraitSrc !== null ? (
          <div className="relative h-[min(52vh,380px)] w-full max-w-[320px] flex-shrink-0 overflow-hidden rounded-2xl border-[5px] border-white/95 shadow-[0_20px_50px_-12px_rgba(60,40,30,0.35)] sm:h-[420px] sm:max-w-[360px]">
            <Image
              src={portraitSrc}
              alt="Yolanda — Baked Bites"
              fill
              className="object-cover object-[center_20%]"
              sizes="(max-width: 1024px) 320px, 360px"
              priority
            />
          </div>
        ) : null}
      </div>
    </section>
  );
}

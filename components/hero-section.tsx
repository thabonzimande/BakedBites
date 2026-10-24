"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useTransform, type MotionValue } from "motion/react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Swirl } from "@/components/brand/swirl";
import { Sparkle } from "@/components/brand/sparkle";
import { BadgeRing } from "@/components/brand/badge-ring";
import { Logo } from "@/components/brand/logo";
import { PinFrame } from "@/components/motion/pin-frame";
import { VelocitySkew } from "@/components/motion/velocity-skew";
import { Magnetic } from "@/components/motion/pointer";
import { staggerDelay } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { FACEBOOK_URL, INSTAGRAM_URL, TIKTOK_URL } from "@/lib/social-links";

interface HeroSectionProps {
  photoSrc: string;
}

type HeroFrame = "flow" | "stage";

const SOCIAL_LINKS: readonly { href: string; label: string; ariaLabel: string }[] = [
  { href: INSTAGRAM_URL, label: "Instagram", ariaLabel: "Baked Bites on Instagram" },
  { href: TIKTOK_URL, label: "TikTok", ariaLabel: "Baked Bites on TikTok" },
  { href: FACEBOOK_URL, label: "Facebook", ariaLabel: "Baked Bites on Facebook" },
];

const MAGNETIC_STRENGTH = 0.35;

function HeroMaskLine({
  line,
  delay,
  className,
}: {
  line: string;
  delay: number;
  className: string;
}): ReactNode {
  return (
    <span className="-mb-[0.12em] block overflow-hidden pb-[0.12em]">
      <span className={cn("mask-rise block", className)} style={{ animationDelay: `${delay}s` }}>
        {line}
      </span>
    </span>
  );
}

function HeroPortrait({ photoSrc, frame }: { photoSrc: string; frame: HeroFrame }): ReactNode {
  const sizeClass =
    frame === "stage"
      ? "relative mx-auto aspect-square w-full max-w-[min(46vh,440px)] md:order-2 md:col-span-5"
      : "relative mx-auto aspect-square w-full max-w-[290px] sm:max-w-[380px] md:order-2 md:col-span-5 md:max-w-none";

  return (
    <VelocitySkew strength={0.35} className={sizeClass}>
      <Swirl variant="marble" drift className="absolute -inset-[14%] h-[128%] w-[128%]" />
      <div className="absolute inset-[7%] overflow-hidden rounded-full border-[6px] border-bb-cream">
        <Image
          src={photoSrc}
          alt="A custom cake by Baked Bites"
          fill
          priority
          className="object-cover"
          sizes="(min-width: 768px) 40vw, 290px"
        />
      </div>
      <div className="absolute -right-3 -top-4 h-24 w-24 sm:h-28 sm:w-28 md:-right-6 md:h-36 md:w-36">
        <BadgeRing className="absolute inset-0 h-full w-full" />
        <Logo
          className="absolute inset-[17%] h-[66%] w-[66%] rounded-full"
          sizes="(min-width: 768px) 96px, 64px"
          priority={false}
        />
      </div>
      <Sparkle className="absolute -left-1 bottom-[14%] h-7 w-7 text-bb-hot md:h-9 md:w-9" />
    </VelocitySkew>
  );
}

function HeroLayout({ photoSrc, frame }: { photoSrc: string; frame: HeroFrame }): ReactNode {
  const gridClass =
    frame === "stage"
      ? "mx-auto grid h-full max-w-6xl items-center gap-10 px-4 pb-14 pt-24 md:grid-cols-12 md:gap-8"
      : "mx-auto grid max-w-6xl items-center gap-12 px-4 pb-16 pt-10 md:grid-cols-12 md:gap-8 md:pb-28 md:pt-16";

  return (
    <div className={frame === "stage" ? "relative h-full" : undefined}>
      <div className={gridClass}>
        <HeroPortrait photoSrc={photoSrc} frame={frame} />
        <div className="md:order-1 md:col-span-7 md:pr-6">
          <p className="eyebrow">Est. 2022 · South Africa</p>
          <VelocitySkew strength={1} className="mt-5">
            <h1 className="font-heading text-display-xl font-semibold text-bb-ink">
              <HeroMaskLine line="Custom cakes and" delay={staggerDelay(0)} className="" />
              <HeroMaskLine
                line="sweet treats"
                delay={staggerDelay(1)}
                className="italic text-bb-ink-pink"
              />
            </h1>
          </VelocitySkew>
          <p className="mt-6 max-w-md text-lede text-muted-foreground">
            Made with love for birthdays, celebrations, and every moment worth
            savouring.
          </p>
          <div className="mt-9 flex flex-wrap gap-4">
            <Magnetic strength={MAGNETIC_STRENGTH} className="inline-flex">
              <Button asChild variant="brand" size="lg">
                <Link href="/shop">Shop treats</Link>
              </Button>
            </Magnetic>
            <Magnetic strength={MAGNETIC_STRENGTH} className="inline-flex">
              <Button asChild variant="outline" size="lg">
                <Link href="/contact">Custom order</Link>
              </Button>
            </Magnetic>
          </div>
          <p className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            <span className="eyebrow text-muted-foreground">Follow us</span>
            {SOCIAL_LINKS.map((social) => (
              <a
                key={social.href}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.ariaLabel}
                className="focus-ring rounded-sm font-semibold text-bb-ink underline decoration-bb-blush decoration-2 underline-offset-4 hover:decoration-bb-hot"
              >
                {social.label}
              </a>
            ))}
          </p>
          {frame === "stage" ? (
            <p className="mt-8 flex items-center gap-3">
              <span className="block h-8 w-px bg-bb-hot" aria-hidden />
              <span className="eyebrow">Scroll</span>
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function CinematicHero({
  photoSrc,
  progress,
}: {
  photoSrc: string;
  progress: MotionValue<number>;
}): ReactNode {
  const opacity = useTransform(progress, [0, 0.78, 1], [1, 1, 0.2]);
  const scale = useTransform(progress, [0, 1], [1, 0.94]);
  const y = useTransform(progress, [0, 1], [0, -28]);

  return (
    <motion.div className="h-full origin-center" style={{ opacity, scale, y }}>
      <HeroLayout photoSrc={photoSrc} frame="stage" />
    </motion.div>
  );
}

export function HeroSection({ photoSrc }: HeroSectionProps): ReactNode {
  return (
    <>
      <section className="relative overflow-hidden cinematic:hidden">
        <HeroLayout photoSrc={photoSrc} frame="flow" />
      </section>
      <div className="hidden cinematic:block">
        <PinFrame pin="hero" dampPanels={null}>
          {(progress) => <CinematicHero photoSrc={photoSrc} progress={progress} />}
        </PinFrame>
      </div>
    </>
  );
}

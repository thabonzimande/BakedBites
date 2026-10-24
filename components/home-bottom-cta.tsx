"use client";

import Link from "next/link";
import { useRef, type ReactNode } from "react";
import { useInView } from "motion/react";
import { Button } from "@/components/ui/button";
import { Swirl } from "@/components/brand/swirl";
import { Sparkle } from "@/components/brand/sparkle";
import { MaskLine } from "@/components/motion/mask-line";
import { Magnetic } from "@/components/motion/pointer";
import { FadeIn } from "@/components/motion/fade-in";
import { staggerDelay } from "@/lib/motion";

const ON_HOT_FOCUS = "focus-visible:ring-bb-cream focus-visible:ring-offset-bb-hot";
const MAGNETIC_STRENGTH = 0.35;

export function HomeBottomCta(): ReactNode {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.45 });

  return (
    <section className="relative overflow-hidden bg-bb-hot text-bb-cream">
      <Swirl variant="wave" drift={false} className="block h-10 w-full bg-background md:h-16" />
      <Swirl
        variant="puddle"
        drift={false}
        className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 opacity-60 md:-bottom-32 md:-right-20 md:h-[26rem] md:w-[26rem]"
      />
      <div ref={ref} className="relative mx-auto max-w-6xl px-4 pb-20 pt-10 md:pb-28 md:pt-14">
        <div className="flex items-start gap-3">
          <h2 className="max-w-2xl font-heading text-display-lg font-semibold">
            <MaskLine
              line="Ready for something"
              delay={staggerDelay(0)}
              active={inView}
              className=""
            />
            <MaskLine
              line="delicious?"
              delay={staggerDelay(1)}
              active={inView}
              className=""
            />
          </h2>
          <Sparkle className="mt-2 h-6 w-6 shrink-0 text-bb-cream md:h-8 md:w-8" />
        </div>
        <FadeIn className="mt-5 max-w-lg">
          <p className="text-[1.1875rem] font-bold leading-snug">
            Browse the shop or tell us about your dream cake.
          </p>
        </FadeIn>
        <div className="mt-10 flex flex-wrap gap-4">
          <Magnetic strength={MAGNETIC_STRENGTH} className="inline-flex">
            <Button asChild variant="outline" size="lg" className={`shadow-hard ${ON_HOT_FOCUS}`}>
              <Link href="/shop">Browse the shop</Link>
            </Button>
          </Magnetic>
          <Magnetic strength={MAGNETIC_STRENGTH} className="inline-flex">
            <Button asChild size="lg" className={ON_HOT_FOCUS}>
              <Link href="/contact">Get in touch</Link>
            </Button>
          </Magnetic>
        </div>
      </div>
    </section>
  );
}

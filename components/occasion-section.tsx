"use client";

import Link from "next/link";
import { motion, useTransform, type MotionValue } from "motion/react";
import { type FocusEvent, type ReactNode } from "react";
import type Lenis from "lenis";
import { Sparkle } from "@/components/brand/sparkle";
import { Swirl } from "@/components/brand/swirl";
import { PinFrame } from "@/components/motion/pin-frame";
import { useLenisRef } from "@/components/motion/smooth-scroll";
import { trackTranslate, trackWidth } from "@/lib/motion";

type OccasionSurface = "cream" | "blush" | "ink" | "hot";

interface Occasion {
  title: string;
  line: string;
  href: string;
  surface: OccasionSurface;
}

interface SurfaceStyle {
  shell: string;
  title: string;
  line: string;
  link: string;
  sparkle: string;
  index: string;
  border: string;
}

const OCCASIONS: readonly Occasion[] = [
  {
    title: "Birthdays",
    line: "Cakes and treats for the day they blow the candles out.",
    href: "/shop?occasion=birthday",
    surface: "cream",
  },
  {
    title: "Weddings",
    line: "Custom cakes for the celebration, made around your brief.",
    href: "/shop?occasion=wedding",
    surface: "blush",
  },
  {
    title: "Baby shower",
    line: "Soft colours and small bites for a new arrival.",
    href: "/shop?occasion=baby_shower",
    surface: "cream",
  },
  {
    title: "Corporate",
    line: "Branded cupcakes, still baked like they came from a kitchen.",
    href: "/shop?occasion=corporate",
    surface: "ink",
  },
  {
    title: "Just because",
    line: "A box of treats, with no occasion required.",
    href: "/shop?occasion=just_because",
    surface: "hot",
  },
  {
    title: "Custom theme",
    line: "Bring the idea. We bake around your colours and your deadline.",
    href: "/shop?occasion=custom",
    surface: "blush",
  },
];

const SURFACES: Record<OccasionSurface, SurfaceStyle> = {
  cream: {
    shell: "bg-background text-bb-ink",
    title: "text-bb-ink",
    line: "text-lede text-muted-foreground",
    link: "text-bb-ink-pink decoration-bb-blush hover:decoration-bb-hot",
    sparkle: "text-bb-hot",
    index: "text-xs font-semibold uppercase tracking-[0.18em] text-bb-ink",
    border: "border-bb-ink",
  },
  blush: {
    shell: "bg-bb-blush text-bb-ink",
    title: "text-bb-ink",
    line: "text-lede text-bb-ink",
    link: "text-bb-ink decoration-bb-hot hover:decoration-bb-ink",
    sparkle: "text-bb-hot",
    index: "text-xs font-semibold uppercase tracking-[0.18em] text-bb-ink",
    border: "border-bb-ink",
  },
  ink: {
    shell: "bg-bb-ink text-bb-cream",
    title: "text-bb-cream",
    line: "text-lede text-bb-cream",
    link: "text-bb-cream decoration-bb-blush hover:decoration-bb-cream",
    sparkle: "text-bb-hot",
    index: "text-xs font-semibold uppercase tracking-[0.18em] text-bb-cream",
    border: "border-bb-blush",
  },
  hot: {
    shell: "bg-bb-hot text-bb-cream",
    title: "text-bb-cream",
    line: "text-[1.1875rem] font-bold leading-snug text-bb-cream",
    link: "text-[1.1875rem] font-bold text-bb-cream decoration-bb-cream hover:decoration-bb-blush",
    sparkle: "text-bb-cream",
    index: "text-[1.1875rem] font-bold uppercase tracking-[0.18em] text-bb-cream",
    border: "border-bb-ink",
  },
};

function panelLabel(index: number): string {
  return String(index + 1).padStart(2, "0");
}

function scrollToPanel(panel: HTMLDivElement, lenis: Lenis, panelCount: number): void {
  const section = panel.closest("section");
  const index = Number(panel.dataset.panelIndex);
  if (section === null || Number.isNaN(index) || panelCount < 2) {
    return;
  }
  const start = section.getBoundingClientRect().top + window.scrollY;
  const travel = section.offsetHeight - window.innerHeight;
  const target = start + (index / (panelCount - 1)) * travel;
  lenis.scrollTo(target);
}

function OccasionCopy({ item, index }: { item: Occasion; index: number }): ReactNode {
  const surface = SURFACES[item.surface];
  return (
    <>
      <p className={`flex items-center gap-2 font-body ${surface.index}`}>
        <Sparkle className={`h-3.5 w-3.5 ${surface.sparkle}`} />
        {panelLabel(index)}
      </p>
      <h3 className={`mt-4 font-heading text-display-xl font-semibold ${surface.title}`}>
        {item.title}
      </h3>
      <p className={`mt-4 max-w-md ${surface.line}`}>{item.line}</p>
      <Link
        href={item.href}
        className={`focus-ring mt-8 inline-block rounded-sm font-semibold underline decoration-2 underline-offset-4 ${surface.link}`}
      >
        See the menu
      </Link>
    </>
  );
}

function DesktopTrack({ progress }: { progress: MotionValue<number> }): ReactNode {
  const lenisRef = useLenisRef();
  const panelCount = OCCASIONS.length;
  const x = useTransform(progress, [0, 1], ["0%", trackTranslate(panelCount)]);
  const scaleX = useTransform(progress, [0, 1], [0, 1]);

  const onFocus = (event: FocusEvent<HTMLDivElement>): void => {
    const instance = lenisRef.current;
    if (instance === null) {
      return;
    }
    scrollToPanel(event.currentTarget, instance, panelCount);
  };

  return (
    <div className="relative h-full overflow-hidden">
      <h2 className="sr-only">Pick a treat by occasion</h2>
      <motion.div className="flex h-full" style={{ x, width: trackWidth(panelCount) }}>
        {OCCASIONS.map((item, index) => {
          const surface = SURFACES[item.surface];
          return (
            <div
              key={item.title}
              data-panel-index={index}
              onFocus={onFocus}
              className={`relative h-full shrink-0 ${surface.shell}`}
              style={{ width: `${100 / panelCount}%` }}
            >
              {item.surface === "cream" || item.surface === "blush" ? (
                <Swirl
                  variant="puddle"
                  drift={false}
                  className="pointer-events-none absolute -bottom-24 -right-16 h-80 w-80 opacity-80"
                />
              ) : null}
              <div className="relative mx-auto flex h-full max-w-6xl flex-col justify-center px-8 pb-16 pt-28 lg:px-16">
                <OccasionCopy item={item} index={index} />
              </div>
            </div>
          );
        })}
      </motion.div>
      <div className="absolute inset-x-0 bottom-0 z-10 h-1 bg-bb-cream">
        <motion.div className="h-full origin-left bg-bb-hot" style={{ scaleX }} />
      </div>
    </div>
  );
}

function StackedOccasions(): ReactNode {
  return (
    <section className="border-y border-border px-4 py-14 cinematic:hidden md:py-20">
      <div className="mx-auto max-w-6xl">
        <h2 className="max-w-xs font-heading text-display-md font-semibold text-bb-ink">
          Pick a treat by occasion
        </h2>
        <div className="mt-8 flex flex-col gap-4">
          {OCCASIONS.map((item, index) => {
            const surface = SURFACES[item.surface];
            return (
              <article
                key={item.title}
                className={`sticky rounded-lg border-2 p-6 shadow-hard ${surface.shell} ${surface.border}`}
                style={{ top: `calc(4.75rem + ${index} * 0.85rem)`, zIndex: index + 1 }}
              >
                <OccasionCopy item={item} index={index} />
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function OccasionSection(): ReactNode {
  return (
    <>
      <StackedOccasions />
      <div className="hidden cinematic:block">
        <PinFrame pin="track" dampPanels={OCCASIONS.length}>
          {(progress) => <DesktopTrack progress={progress} />}
        </PinFrame>
      </div>
    </>
  );
}

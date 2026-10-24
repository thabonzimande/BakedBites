import type { ReactNode } from "react";
import { Sparkle } from "@/components/brand/sparkle";
import { ScrubParagraph } from "@/components/motion/scrub-paragraph";

const SCRUB_COPY =
  "Baked Bites is built on family recipes, late-night mixing bowls, and the joy of seeing someone's face light up when the box opens.";

export function HomeScrubCopy(): ReactNode {
  return (
    <section className="bg-bb-blush py-20 md:py-32">
      <div className="mx-auto max-w-4xl px-4">
        <p className="eyebrow flex items-center gap-2 text-bb-ink">
          <Sparkle className="h-3.5 w-3.5 text-bb-hot" />
          Made with love
        </p>
        <ScrubParagraph
          text={SCRUB_COPY}
          className="mt-6 font-heading text-display-md font-medium leading-[1.28] text-bb-ink"
        />
      </div>
    </section>
  );
}

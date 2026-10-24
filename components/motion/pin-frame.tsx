"use client";

import { useScroll, type MotionValue } from "motion/react";
import { useRef, type ReactNode } from "react";
import { pinLength } from "@/lib/motion";

export function PinFrame({
  pin,
  dampPanels,
  children,
}: {
  pin: keyof typeof pinLength;
  dampPanels: number | null;
  children: (progress: MotionValue<number>) => ReactNode;
}): ReactNode {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  return (
    <section
      ref={ref}
      data-scroll-damp={dampPanels === null ? undefined : ""}
      data-damp-panels={dampPanels === null ? undefined : dampPanels}
      className="relative cinematic:[height:var(--pin)]"
      style={{ ["--pin" as string]: `${pinLength[pin]}svh` }}
    >
      <div className="cinematic:sticky cinematic:top-0 cinematic:h-svh cinematic:overflow-hidden">
        {children(scrollYProgress)}
      </div>
    </section>
  );
}

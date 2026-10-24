"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { motionDuration, motionEaseExpo } from "@/lib/motion";
import { useMotionAllowed } from "@/components/motion/use-motion-preference";

interface MaskLineProps {
  line: string;
  delay: number;
  active: boolean;
  className: string;
}

function MaskLineMotion({ line, delay, active, className }: MaskLineProps): ReactNode {
  return (
    <span className="-mb-[0.12em] block overflow-hidden pb-[0.12em]">
      <motion.span
        className={cn("block", className)}
        initial={{ y: "110%" }}
        animate={active ? { y: "0%" } : undefined}
        transition={{ duration: motionDuration.base, delay, ease: motionEaseExpo }}
      >
        {line}
      </motion.span>
    </span>
  );
}

export function MaskLine({ line, delay, active, className }: MaskLineProps): ReactNode {
  const motionAllowed = useMotionAllowed();
  if (!motionAllowed) {
    return <span className={cn("block", className)}>{line}</span>;
  }
  return <MaskLineMotion line={line} delay={delay} active={active} className={className} />;
}

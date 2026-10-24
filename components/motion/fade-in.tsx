"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { motionDuration, motionEaseCalm } from "@/lib/motion";
import { useMotionAllowed } from "@/components/motion/use-motion-preference";

interface FadeInProps {
  children: ReactNode;
  className: string;
}

export function FadeIn({ children, className }: FadeInProps): ReactNode {
  const motionAllowed = useMotionAllowed();
  if (!motionAllowed) {
    return <div className={className}>{children}</div>;
  }
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: motionDuration.base, ease: motionEaseCalm }}
    >
      {children}
    </motion.div>
  );
}

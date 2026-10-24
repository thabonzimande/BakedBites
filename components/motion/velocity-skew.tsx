"use client";

import { motion, useSpring, useTransform } from "motion/react";
import type { ReactNode } from "react";
import { motionSpring, velocitySkew } from "@/lib/motion";
import { useScrollVelocity } from "@/components/motion/smooth-scroll";
import { useMotionAllowed } from "@/components/motion/use-motion-preference";

interface VelocitySkewProps {
  children: ReactNode;
  strength: number;
  className: string;
}

export function VelocitySkew({
  children,
  strength,
  className,
}: VelocitySkewProps): ReactNode {
  const motionAllowed = useMotionAllowed();
  const velocity = useScrollVelocity();
  const max = velocitySkew.maxDeg * strength;
  const target = useTransform(
    velocity,
    [-velocitySkew.fullVelocity, velocitySkew.fullVelocity],
    [max, -max],
    { clamp: true }
  );
  const skewY = useSpring(target, motionSpring.skew);
  const scaleY = useTransform(skewY, (deg: number): number => {
    return 1 + (Math.abs(deg) / velocitySkew.maxDeg) * 0.04;
  });
  const style = motionAllowed ? { skewY, scaleY } : undefined;

  return (
    <motion.div className={className} style={style}>
      {children}
    </motion.div>
  );
}

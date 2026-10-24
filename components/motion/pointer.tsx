"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import { useRef, type PointerEvent, type ReactNode } from "react";
import { motionSpring } from "@/lib/motion";
import { useFinePointer } from "@/components/motion/use-motion-preference";

interface MagneticProps {
  children: ReactNode;
  strength: number;
  className: string;
}

const tiltMaxDeg = 9;

export function Magnetic({ children, strength, className }: MagneticProps): ReactNode {
  const fine = useFinePointer();
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, motionSpring.magnetic);
  const springY = useSpring(y, motionSpring.magnetic);

  const onPointerMove = (event: PointerEvent<HTMLDivElement>): void => {
    if (!fine || ref.current === null) {
      return;
    }
    const rect = ref.current.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    x.set(dx * strength);
    y.set(dy * strength);
  };

  const onPointerLeave = (): void => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      className={className}
      style={fine ? { x: springX, y: springY } : undefined}
      onPointerMove={fine ? onPointerMove : undefined}
      onPointerLeave={fine ? onPointerLeave : undefined}
    >
      {children}
    </motion.div>
  );
}

interface TiltCardProps {
  children: ReactNode;
  className: string;
}

function clampTilt(value: number): number {
  return Math.max(-tiltMaxDeg, Math.min(tiltMaxDeg, value));
}

export function TiltCard({ children, className }: TiltCardProps): ReactNode {
  const fine = useFinePointer();
  const ref = useRef<HTMLDivElement>(null);
  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const springX = useSpring(rotateX, motionSpring.tilt);
  const springY = useSpring(rotateY, motionSpring.tilt);

  const onPointerMove = (event: PointerEvent<HTMLDivElement>): void => {
    if (!fine || ref.current === null) {
      return;
    }
    const rect = ref.current.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    rotateY.set(clampTilt(px * tiltMaxDeg * 2));
    rotateX.set(clampTilt(-py * tiltMaxDeg * 2));
  };

  const onPointerLeave = (): void => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <div className={className} style={fine ? { perspective: 800 } : undefined}>
      <motion.div
        ref={ref}
        className="h-full"
        style={fine ? { rotateX: springX, rotateY: springY } : undefined}
        onPointerMove={fine ? onPointerMove : undefined}
        onPointerLeave={fine ? onPointerLeave : undefined}
      >
        {children}
      </motion.div>
    </div>
  );
}

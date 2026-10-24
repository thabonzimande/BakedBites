"use client";

import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef, type ReactNode } from "react";
import { useMotionAllowed } from "@/components/motion/use-motion-preference";

interface ScrubParagraphProps {
  text: string;
  className: string;
}

interface ScrubWordProps {
  word: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
}

function ScrubWord({ word, index, total, progress }: ScrubWordProps): ReactNode {
  const start = index / total;
  const end = Math.min(1, start + 4 / total);
  const opacity = useTransform(progress, [start, end], [0.15, 1]);
  return <motion.span style={{ opacity }}>{word} </motion.span>;
}

export function ScrubParagraph({ text, className }: ScrubParagraphProps): ReactNode {
  const ref = useRef<HTMLParagraphElement>(null);
  const motionAllowed = useMotionAllowed();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 90%", "end 45%"],
  });
  const words = text.split(" ");

  if (!motionAllowed) {
    return (
      <p ref={ref} className={className}>
        {text}
      </p>
    );
  }

  return (
    <p ref={ref} className={className}>
      {words.map((word, index) => (
        <ScrubWord
          key={`${word}-${index}`}
          word={word}
          index={index}
          total={words.length}
          progress={scrollYProgress}
        />
      ))}
    </p>
  );
}

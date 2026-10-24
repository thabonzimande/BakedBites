"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  type MutableRefObject,
  type ReactNode,
  type RefObject,
} from "react";
import { usePathname } from "next/navigation";
import { motionValue, type MotionValue } from "motion/react";
import Lenis, { type VirtualScrollData } from "lenis";
import { dampTrackDelta } from "@/lib/motion";

interface ScrollSignal {
  velocity: MotionValue<number>;
  lenisRef: RefObject<Lenis | null>;
  lockedRef: MutableRefObject<boolean>;
}

const ScrollContext = createContext<ScrollSignal | null>(null);

function useScrollSignal(): ScrollSignal {
  const signal = useContext(ScrollContext);
  if (signal === null) {
    throw new Error("useScrollVelocity must sit inside <SmoothScroll>");
  }
  return signal;
}

export const useScrollVelocity = (): MotionValue<number> => {
  return useScrollSignal().velocity;
};

export function useLenisRef(): RefObject<Lenis | null> {
  return useScrollSignal().lenisRef;
}

export function useLockSmoothScroll({ locked }: { locked: boolean }): void {
  const signal = useScrollSignal();

  useEffect(() => {
    signal.lockedRef.current = locked;
    const instance = signal.lenisRef.current;
    if (instance === null) {
      return;
    }
    if (locked) {
      instance.stop();
      return;
    }
    instance.start();
  }, [locked, signal]);
}

export function SmoothScroll({ children }: { children: ReactNode }): ReactNode {
  const lenisRef = useRef<Lenis | null>(null);
  const lockedRef = useRef<boolean>(false);
  const signalRef = useRef<ScrollSignal | null>(null);
  const pathname = usePathname();
  const skipReset = useRef<boolean>(true);

  if (signalRef.current === null) {
    signalRef.current = { lenisRef, lockedRef, velocity: motionValue(0) };
  }
  const signal = signalRef.current;

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let unsubscribe: (() => void) | null = null;

    const connect = (): void => {
      if (media.matches) {
        return;
      }
      const instance = new Lenis({
        autoRaf: true,
        lerp: 0.12,
        anchors: true,
        stopInertiaOnNavigate: true,
        virtualScroll: (data: VirtualScrollData) => {
          const section = document.querySelector<HTMLElement>("[data-scroll-damp]");
          const panelCount = Number(section?.dataset.dampPanels);
          if (section === null || !Number.isFinite(panelCount)) {
            return true;
          }
          const top = section.getBoundingClientRect().top + instance.animatedScroll;
          const next = dampTrackDelta({
            deltaY: data.deltaY,
            targetScroll: instance.targetScroll,
            animatedScroll: instance.animatedScroll,
            rangeStart: top,
            rangeEnd: top + section.offsetHeight - window.innerHeight,
            panelCount,
          });
          data.deltaY = next === 0 ? Math.sign(data.deltaY) * 0.01 : next;
          return true;
        },
      });
      lenisRef.current = instance;
      if (signal.lockedRef.current) {
        instance.stop();
      }
      unsubscribe = instance.on("scroll", (lenis: Lenis) => {
        signal.velocity.set(lenis.velocity);
      });
    };

    const disconnect = (): void => {
      if (unsubscribe !== null) {
        unsubscribe();
        unsubscribe = null;
      }
      const instance = lenisRef.current;
      if (instance !== null) {
        instance.destroy();
      }
      lenisRef.current = null;
      signal.velocity.set(0);
    };

    const sync = (): void => {
      disconnect();
      connect();
    };

    sync();
    media.addEventListener("change", sync);
    return () => {
      media.removeEventListener("change", sync);
      disconnect();
    };
  }, [signal]);

  useEffect(() => {
    if (skipReset.current) {
      skipReset.current = false;
      return;
    }
    const instance = lenisRef.current;
    if (instance === null) {
      return;
    }
    instance.scrollTo(0, { immediate: true });
  }, [pathname]);

  return <ScrollContext.Provider value={signal}>{children}</ScrollContext.Provider>;
}

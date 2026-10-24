"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { finePointerQuery } from "@/lib/motion";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function useMediaMatch(query: string): boolean {
  const [matches, setMatches] = useState<boolean>(false);

  useIsoLayoutEffect(() => {
    const media = window.matchMedia(query);
    const sync = (): void => {
      setMatches(media.matches);
    };
    sync();
    media.addEventListener("change", sync);
    return () => {
      media.removeEventListener("change", sync);
    };
  }, [query]);

  return matches;
}

/** False on the server so the first paint is plain, visible markup. */
export function useMotionAllowed(): boolean {
  return useMediaMatch("(prefers-reduced-motion: no-preference)");
}

export function useFinePointer(): boolean {
  return useMediaMatch(finePointerQuery);
}

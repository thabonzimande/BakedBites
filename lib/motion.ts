export const motionEaseExpo: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const motionEaseCalm: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const motionDuration = { micro: 0.18, fast: 0.3, base: 0.6, slow: 1 };
export const motionStagger = 0.08;
export const staggerDelay = (index: number): number => index * motionStagger;

export const motionSpring = {
  magnetic: { stiffness: 260, damping: 18, mass: 0.5 },
  skew: { stiffness: 140, damping: 24, mass: 0.6 },
  tilt: { stiffness: 220, damping: 22, mass: 0.6 },
};

// How many viewport-heights a pinned section consumes.
export const pinLength = { hero: 170, track: 340 } as const;

// While the occasion track is in view, wheel input is softened and cannot
// queue more than this fraction of one panel ahead of what is on screen.
export const trackScrollGain = 0.42;
export const trackScrollLead = 0.6;

export function dampTrackDelta(input: {
  deltaY: number;
  targetScroll: number;
  animatedScroll: number;
  rangeStart: number;
  rangeEnd: number;
  panelCount: number;
}): number {
  const { deltaY, targetScroll, animatedScroll, rangeStart, rangeEnd, panelCount } = input;
  if (deltaY === 0 || panelCount < 2) {
    return deltaY;
  }
  const travel = rangeEnd - rangeStart;
  if (travel <= 0) {
    return deltaY;
  }

  const maxLead = (travel / (panelCount - 1)) * trackScrollLead;
  const direction = Math.sign(deltaY);
  const proposed = targetScroll + deltaY;
  const movingThrough =
    direction > 0
      ? animatedScroll < rangeEnd && proposed > rangeStart
      : animatedScroll > rangeStart && proposed < rangeEnd;
  if (!movingThrough) {
    return deltaY;
  }

  if (direction > 0) {
    const furthest = Math.min(rangeEnd, Math.max(animatedScroll, rangeStart) + maxLead);
    if (targetScroll >= furthest) {
      return 0;
    }
    const approach = Math.max(0, Math.min(deltaY, rangeStart - targetScroll));
    const insideRoom = furthest - Math.max(targetScroll, rangeStart);
    const inside = Math.min(
      Math.max(0, deltaY - approach) * trackScrollGain,
      Math.max(0, insideRoom),
    );
    return approach + inside;
  }

  const furthest = Math.max(rangeStart, Math.min(animatedScroll, rangeEnd) - maxLead);
  if (targetScroll <= furthest) {
    return 0;
  }
  const approach = Math.min(0, Math.max(deltaY, rangeEnd - targetScroll));
  const insideRoom = Math.min(targetScroll, rangeEnd) - furthest;
  const insideMagnitude = Math.max(0, -deltaY + approach) * trackScrollGain;
  const inside = -Math.min(insideMagnitude, Math.max(0, insideRoom));
  return approach + inside;
}

export const cinematicQuery =
  "(min-width: 64rem) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
export const finePointerQuery =
  "(pointer: fine) and (prefers-reduced-motion: no-preference)";

export const velocitySkew = { maxDeg: 4, fullVelocity: 60 } as const;

export function trackWidth(panelCount: number): string {
  return `${panelCount * 100}%`;
}

export function trackTranslate(panelCount: number): string {
  return `-${((panelCount - 1) / panelCount) * 100}%`;
}

/**
 * Calm-style easing functions for Three.js animations.
 * Designed to feel organic and meditative — gentle acceleration,
 * smooth coast, soft landing.
 */

/** Camera moves, brain repositioning, region return flight */
export function calmMove(t: number): number {
  // cubic-bezier(0.25, 0.1, 0.25, 1.0) approximation
  return t < 0.5
    ? 4 * t * t * t
    : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/** Background fades, opacity transitions, card reveals */
export function calmFade(t: number): number {
  // cubic-bezier(0.4, 0.0, 0.2, 1.0) — Material Design's standard curve
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return t < 0.5
    ? 2 * t * t
    : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

/** Region piece arriving — gentle overshoot then settle */
export function calmSpring(t: number): number {
  // cubic-bezier(0.34, 1.56, 0.64, 1.0) approximation
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const c4 = (2 * Math.PI) / 4.5;
  return t < 0.5
    ? (1 - Math.cos(t * Math.PI)) / 2
    : 1 + (Math.cos((1 - t) * c4) * Math.pow(1 - t, 1.5)) * 0.15;
}

/** CSS cubic-bezier values for use in style attributes */
export const CSS_EASINGS = {
  calmMove: 'cubic-bezier(0.25, 0.1, 0.25, 1.0)',
  calmFade: 'cubic-bezier(0.4, 0.0, 0.2, 1.0)',
  calmSpring: 'cubic-bezier(0.34, 1.56, 0.64, 1.0)',
} as const;

/** Standard durations in ms */
export const DURATIONS = {
  backgroundTransition: 800,
  brainReposition: 1000,
  regionBreakAway: 900,
  regionReassembly: 700,
  cardSlideIn: 600,
  cardStagger: 80,
  cardSlideOut: 300,
  hoverHighlight: 400,
  navPillHover: 250,
  tourTransitionTotal: 2200,
} as const;

/**
 * Animate a value from 0 to 1 over a duration, calling onUpdate each frame.
 * Returns a cancel function.
 */
export function animate(
  duration: number,
  easingFn: (t: number) => number,
  onUpdate: (easedT: number) => void,
  onComplete?: () => void,
): () => void {
  const startTime = performance.now();
  let rafId: number;
  let cancelled = false;

  const tick = (now: number) => {
    if (cancelled) return;
    const elapsed = now - startTime;
    const rawT = Math.min(elapsed / duration, 1);
    const easedT = easingFn(rawT);
    onUpdate(easedT);
    if (rawT < 1) {
      rafId = requestAnimationFrame(tick);
    } else {
      onComplete?.();
    }
  };

  rafId = requestAnimationFrame(tick);

  return () => {
    cancelled = true;
    cancelAnimationFrame(rafId);
  };
}

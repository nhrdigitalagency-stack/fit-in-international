export const MOTION_DURATION = {
  micro: 0.18,
  fast: 0.36,
  base: 0.68,
  slow: 0.96,
  cinematic: 1.25,
  heroSequence: 1.5,
  pageCurtainIn: 0.32,
  pageCurtainOut: 0.48,
} as const;

export const MOTION_STAGGER = {
  tight: 0.045,
  base: 0.08,
  relaxed: 0.12,
  words: 0.032,
  lines: 0.085,
} as const;

export const MOTION_DISTANCE = {
  desktop: {
    subtle: 16,
    base: 28,
    monumental: 44,
    horizontal: 36,
  },
  mobile: {
    subtle: 10,
    base: 18,
    monumental: 24,
    horizontal: 20,
  },
} as const;

export const PARALLAX_INTENSITY = {
  subtle: -4,
  standard: -8,
  deep: -14,
  heroTitleY: 28,
  heroAthleteY: -18,
} as const;

export const MM_QUERIES = {
  desktopFine: '(min-width: 1024px) and (pointer: fine)',
  tabletUp: '(min-width: 768px)',
  mobile: '(max-width: 767px)',
  reduced: '(prefers-reduced-motion: reduce)',
} as const;

export const SCROLL_DEFAULTS = {
  start: 'top 85%',
  startEarly: 'top 90%',
  startLate: 'top 78%',
} as const;

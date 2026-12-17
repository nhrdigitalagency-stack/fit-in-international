export const EASE = {
  out: 'power3.out',
  outCrisp: 'power4.out',
  outSoft: 'power2.out',
  expo: 'expo.out',
  inOut: 'power3.inOut',
  inOutSoft: 'power2.inOut',
  linear: 'none',
} as const;

export const CSS_EASE = {
  editorial: 'cubic-bezier(0.16, 1, 0.3, 1)',
  snappy: 'cubic-bezier(0.22, 1, 0.36, 1)',
  smooth: 'cubic-bezier(0.4, 0, 0.2, 1)',
} as const;

export type EasingKey = keyof typeof EASE;

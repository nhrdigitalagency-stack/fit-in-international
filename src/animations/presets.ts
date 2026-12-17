import { MOTION_DISTANCE, MOTION_DURATION } from './config';
import { EASE } from './easings';

export type RevealVariant =
  | 'fadeUp'
  | 'maskUp'
  | 'slideLeft'
  | 'slideRight'
  | 'scaleSettle'
  | 'fade';

export interface MotionPresetVars {
  from: gsap.TweenVars;
  to: gsap.TweenVars;
}

export function getRevealPreset(
  variant: RevealVariant,
  isMobile: boolean,
  duration: number = MOTION_DURATION.base,
): MotionPresetVars {
  const dist = isMobile ? MOTION_DISTANCE.mobile : MOTION_DISTANCE.desktop;

  switch (variant) {
    case 'maskUp':
      return {
        from: { y: dist.base, opacity: 0, clipPath: 'inset(0% 0% 100% 0%)' },
        to: {
          y: 0,
          opacity: 1,
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: duration + 0.08,
          ease: EASE.outCrisp,
          clearProps: 'transform,clipPath',
        },
      };
    case 'slideLeft':
      return {
        from: { x: dist.horizontal, opacity: 0 },
        to: {
          x: 0,
          opacity: 1,
          duration,
          ease: EASE.out,
          clearProps: 'transform',
        },
      };
    case 'slideRight':
      return {
        from: { x: -dist.horizontal, opacity: 0 },
        to: {
          x: 0,
          opacity: 1,
          duration,
          ease: EASE.out,
          clearProps: 'transform',
        },
      };
    case 'scaleSettle':
      return {
        from: { y: dist.subtle, scale: 0.96, opacity: 0 },
        to: {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: duration + 0.06,
          ease: EASE.outSoft,
          clearProps: 'transform',
        },
      };
    case 'fade':
      return {
        from: { opacity: 0 },
        to: {
          opacity: 1,
          duration: duration * 0.85,
          ease: EASE.outSoft,
        },
      };
    case 'fadeUp':
    default:
      return {
        from: { y: dist.base, opacity: 0 },
        to: {
          y: 0,
          opacity: 1,
          duration,
          ease: EASE.out,
          clearProps: 'transform',
        },
      };
  }
}

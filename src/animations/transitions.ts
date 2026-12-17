import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { MOTION_DURATION } from './config';
import { EASE } from './easings';

gsap.registerPlugin(Flip);

export function animateModalIn(backdrop: HTMLElement | null, panel: HTMLElement | null) {
  if (!backdrop || !panel) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  gsap.fromTo(
    backdrop,
    { opacity: 0 },
    { opacity: 1, duration: 0.24, ease: EASE.outSoft },
  );
  gsap.fromTo(
    panel,
    { y: 22, scale: 0.97, opacity: 0 },
    {
      y: 0,
      scale: 1,
      opacity: 1,
      duration: 0.38,
      ease: EASE.out,
      clearProps: 'transform',
    },
  );
}

export function runFlipLayout(
  state: Flip.FlipState,
  targets: string | Element | Element[],
  options?: { duration?: number; stagger?: number },
) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  return Flip.from(state, {
    targets,
    duration: options?.duration ?? MOTION_DURATION.base * 0.85,
    stagger: options?.stagger ?? 0.03,
    ease: EASE.inOut,
    absolute: false,
    prune: true,
    onEnter: (elements) =>
      gsap.fromTo(
        elements,
        { opacity: 0, scale: 0.94, y: 16 },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.45,
          stagger: 0.04,
          ease: EASE.out,
          clearProps: 'transform',
        },
      ),
    onLeave: (elements) =>
      gsap.to(elements, {
        opacity: 0,
        scale: 0.95,
        duration: 0.25,
        ease: EASE.outSoft,
      }),
  });
}

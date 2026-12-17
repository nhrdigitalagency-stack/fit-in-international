import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MM_QUERIES, PARALLAX_INTENSITY } from './config';
import { EASE } from './easings';

gsap.registerPlugin(ScrollTrigger);

export function createParallaxEffect(
  target: gsap.TweenTarget,
  trigger: gsap.DOMTarget,
  yPercent: number = PARALLAX_INTENSITY.standard,
): gsap.core.Tween | null {
  if (window.matchMedia(MM_QUERIES.reduced).matches) return null;

  const isMobile = window.matchMedia(MM_QUERIES.mobile).matches;
  const scaledPercent = isMobile ? yPercent * 0.4 : yPercent;

  return gsap.fromTo(
    target,
    { yPercent: Math.abs(scaledPercent) * 0.35 },
    {
      yPercent: scaledPercent,
      ease: EASE.linear,
      scrollTrigger: {
        trigger,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    },
  );
}

export function createHairlineDraw(
  target: gsap.TweenTarget,
  trigger: gsap.DOMTarget,
  delay = 0,
) {
  return gsap.fromTo(
    target,
    { scaleX: 0, transformOrigin: 'left center' },
    {
      scaleX: 1,
      duration: 0.85,
      delay,
      ease: EASE.expo,
      clearProps: 'transform',
      scrollTrigger: {
        trigger,
        start: 'top 88%',
        once: true,
      },
    },
  );
}

export function refreshScrollTriggersSafe() {
  requestAnimationFrame(() => {
    ScrollTrigger.refresh();
  });
}

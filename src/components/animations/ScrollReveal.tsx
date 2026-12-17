import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MOTION_DURATION, SCROLL_DEFAULTS } from '../../animations/config';
import { getRevealPreset, RevealVariant } from '../../animations/presets';
import { useMotionContext } from './MotionProvider';

gsap.registerPlugin(ScrollTrigger);

interface ScrollRevealProps {
  children: React.ReactNode;
  variant?: RevealVariant;
  delay?: number;
  duration?: number;
  className?: string;
}

export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  variant = 'fadeUp',
  delay = 0,
  duration = MOTION_DURATION.base,
  className = '',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const { reducedMotion, isMobile } = useMotionContext();

  useEffect(() => {
    if (reducedMotion || !ref.current) return;
    const preset = getRevealPreset(variant, isMobile, duration);

    const ctx = gsap.context(() => {
      gsap.fromTo(ref.current, preset.from, {
        ...preset.to,
        delay,
        scrollTrigger: {
          trigger: ref.current,
          start: SCROLL_DEFAULTS.start,
          once: true,
        },
      });
    }, ref);

    return () => ctx.revert();
  }, [delay, duration, isMobile, reducedMotion, variant]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
};

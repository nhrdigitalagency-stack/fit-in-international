import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MOTION_DURATION, MOTION_STAGGER, SCROLL_DEFAULTS } from '../../animations/config';
import { getRevealPreset, RevealVariant } from '../../animations/presets';
import { useMotionContext } from './MotionProvider';

gsap.registerPlugin(ScrollTrigger);

interface StaggerRevealProps {
  children: React.ReactNode;
  selector?: string;
  variant?: RevealVariant;
  stagger?: number;
  duration?: number;
  className?: string;
}

export const StaggerReveal: React.FC<StaggerRevealProps> = ({
  children,
  selector = '> *',
  variant = 'fadeUp',
  stagger = MOTION_STAGGER.base,
  duration = MOTION_DURATION.base,
  className = '',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const { reducedMotion, isMobile } = useMotionContext();

  useEffect(() => {
    if (reducedMotion || !ref.current) return;
    const targets =
      selector === '> *'
        ? Array.from(ref.current.children)
        : ref.current.querySelectorAll(selector);

    if (!targets.length) return;
    const preset = getRevealPreset(variant, isMobile, duration);

    const ctx = gsap.context(() => {
      gsap.fromTo(targets, preset.from, {
        ...preset.to,
        stagger,
        scrollTrigger: {
          trigger: ref.current,
          start: SCROLL_DEFAULTS.start,
          once: true,
        },
      });
    }, ref);

    return () => ctx.revert();
  }, [duration, isMobile, reducedMotion, selector, stagger, variant]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
};

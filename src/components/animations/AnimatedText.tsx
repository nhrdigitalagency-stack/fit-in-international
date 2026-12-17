import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MOTION_DISTANCE, MOTION_DURATION, MOTION_STAGGER, SCROLL_DEFAULTS } from '../../animations/config';
import { EASE } from '../../animations/easings';
import { useMotionContext } from './MotionProvider';

gsap.registerPlugin(ScrollTrigger);

interface AnimatedTextProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  immediate?: boolean;
  mode?: 'mask' | 'words' | 'fade';
  text?: string;
}

export const AnimatedText: React.FC<AnimatedTextProps> = ({
  children,
  className = '',
  delay = 0,
  immediate = false,
  mode = 'mask',
  text,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const { reducedMotion, isMobile } = useMotionContext();

  useEffect(() => {
    const el = ref.current;
    if (reducedMotion || !el) return;

    const dist = isMobile ? MOTION_DISTANCE.mobile.base : MOTION_DISTANCE.desktop.base;

    const ctx = gsap.context(() => {
      if (mode === 'words' && text) {
        const wordEls = el.querySelectorAll('.anim-word-inner');
        if (wordEls.length > 0) {
          gsap.fromTo(
            wordEls,
            { yPercent: 110, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              duration: MOTION_DURATION.base + 0.08,
              stagger: MOTION_STAGGER.words,
              delay,
              ease: EASE.outCrisp,
              clearProps: 'transform',
              scrollTrigger: immediate
                ? undefined
                : {
                    trigger: el,
                    start: SCROLL_DEFAULTS.startEarly,
                    once: true,
                  },
            },
          );
          return;
        }
      }

      if (mode === 'fade') {
        gsap.fromTo(
          el,
          { opacity: 0, y: dist * 0.5 },
          {
            opacity: 1,
            y: 0,
            duration: MOTION_DURATION.base,
            delay,
            ease: EASE.outSoft,
            clearProps: 'transform',
            scrollTrigger: immediate
              ? undefined
              : {
                  trigger: el,
                  start: SCROLL_DEFAULTS.startEarly,
                  once: true,
                },
          },
        );
        return;
      }

      // Default: crisp editorial mask reveal
      gsap.fromTo(
        el,
        { y: dist, opacity: 0, clipPath: 'inset(0% 0% 100% 0%)' },
        {
          y: 0,
          opacity: 1,
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: MOTION_DURATION.base + 0.06,
          delay,
          ease: EASE.outCrisp,
          clearProps: 'transform,clipPath',
          scrollTrigger: immediate
            ? undefined
            : {
                trigger: el,
                start: SCROLL_DEFAULTS.startEarly,
                once: true,
              },
        },
      );
    }, ref);

    return () => ctx.revert();
  }, [delay, immediate, isMobile, mode, reducedMotion, text]);

  if (mode === 'words' && text) {
    const words = text.split(' ');
    return (
      <div ref={ref} className={className} aria-label={text}>
        <span className="sr-only">{text}</span>
        <span aria-hidden="true">
          {words.map((word, i) => (
            <span key={`${word}-${i}`} className="inline-block overflow-hidden align-bottom mr-[0.26em]">
              <span className="anim-word-inner inline-block">{word}</span>
            </span>
          ))}
        </span>
      </div>
    );
  }

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
};

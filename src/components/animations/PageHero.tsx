import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MOTION_DURATION, MOTION_STAGGER } from '../../animations/config';
import { EASE } from '../../animations/easings';
import { useMotionContext } from './MotionProvider';

gsap.registerPlugin(ScrollTrigger);

interface PageHeroProps {
  kicker: string;
  titleLine1: string;
  titleLine2?: string;
  subtitle: string;
  image?: string;
  imageAlt?: string;
  children?: React.ReactNode;
}

export const PageHero: React.FC<PageHeroProps> = ({
  kicker,
  titleLine1,
  titleLine2,
  subtitle,
  image,
  imageAlt = 'FIT IN International',
  children,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const bgImgRef = useRef<HTMLImageElement>(null);
  const { reducedMotion, parallaxFactor } = useMotionContext();

  useEffect(() => {
    if (reducedMotion || !containerRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: EASE.outCrisp } });

      tl.fromTo(
        '.page-hero-kicker',
        { y: 16, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.55, ease: EASE.out, clearProps: 'transform' },
        0.04,
      )
        .fromTo(
          '.page-hero-line',
          { yPercent: 105, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            stagger: MOTION_STAGGER.lines,
            duration: MOTION_DURATION.base + 0.14,
            ease: EASE.outCrisp,
            clearProps: 'transform',
          },
          0.12,
        )
        .fromTo(
          '.page-hero-sub',
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            stagger: 0.08,
            duration: 0.65,
            ease: EASE.out,
            clearProps: 'transform',
          },
          0.28,
        );

      if (bgImgRef.current && parallaxFactor > 0) {
        gsap.to(bgImgRef.current, {
          yPercent: -10 * parallaxFactor,
          ease: EASE.linear,
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }
    }, containerRef);

    return () => ctx.revert();
  }, [titleLine1, titleLine2, reducedMotion, parallaxFactor]);

  return (
    <section className="bg-white dark:bg-[#060911] p-2 sm:p-3 transition-colors duration-300">
      <div
        ref={containerRef}
        className="volta-hero-gradient relative overflow-hidden rounded-[24px] sm:rounded-[32px] pt-28 sm:pt-36 pb-12 sm:pb-16 px-5 sm:px-10 lg:px-14 text-white"
      >
        {image && (
          <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
            <img
              ref={bgImgRef}
              src={image}
              alt={imageAlt}
              referrerPolicy="no-referrer"
              className="h-[116%] w-full object-cover opacity-20 mix-blend-luminosity"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#081B48] via-[#081B48]/70 to-[#081B48]/85" />
          </div>
        )}

        <div className="relative z-10 mx-auto max-w-[1280px]">
          <p className="page-hero-kicker font-mono text-[11px] uppercase tracking-[0.2em] text-white/75">
            {kicker}
          </p>

          <h1
            className="mt-4 font-light uppercase tracking-[-0.04em] leading-[1.05] text-white [overflow-wrap:anywhere]"
            style={{ fontSize: 'clamp(2.2rem, 6vw, 5.4rem)' }}
          >
            <span className="block overflow-hidden py-[0.05em]">
              <span className="page-hero-line block">{titleLine1}</span>
            </span>
            {titleLine2 && (
              <span className="block overflow-hidden py-[0.05em]">
                <span className="page-hero-line block text-white/85">{titleLine2}</span>
              </span>
            )}
          </h1>

          <div className="mt-7 grid gap-6 lg:grid-cols-12 lg:items-end">
            <p className="page-hero-sub lg:col-span-6 text-sm sm:text-base leading-relaxed text-white/80 max-w-xl">
              {subtitle}
            </p>
            {children && <div className="page-hero-sub lg:col-span-6 lg:text-right">{children}</div>}
          </div>
        </div>
      </div>
    </section>
  );
};

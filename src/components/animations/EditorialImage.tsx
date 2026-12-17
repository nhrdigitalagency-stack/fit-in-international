import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MOTION_DURATION, PARALLAX_INTENSITY, SCROLL_DEFAULTS } from '../../animations/config';
import { EASE } from '../../animations/easings';
import { useMotionContext } from './MotionProvider';

gsap.registerPlugin(ScrollTrigger);

export type ImageRevealVariant = 'vertical' | 'horizontal' | 'cinematic' | 'calm';

interface EditorialImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  parallax?: boolean | number;
  variant?: ImageRevealVariant;
  captionNote?: string;
  loading?: 'lazy' | 'eager';
}

export const EditorialImage: React.FC<EditorialImageProps> = ({
  src,
  alt,
  className = '',
  imgClassName = '',
  parallax = false,
  variant = 'vertical',
  captionNote,
  loading = 'lazy',
}) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const { reducedMotion, parallaxFactor } = useMotionContext();

  useEffect(() => {
    if (reducedMotion || !wrapRef.current || !imgRef.current) return;

    const clipFrom =
      variant === 'horizontal'
        ? 'inset(0% 100% 0% 0%)'
        : variant === 'cinematic'
          ? 'inset(10% 4% 10% 4%)'
          : 'inset(8% 0% 8% 0%)';

    const revealDuration =
      variant === 'calm' ? MOTION_DURATION.slow + 0.14 : MOTION_DURATION.slow;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        wrapRef.current,
        { clipPath: clipFrom, opacity: 0.7 },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          opacity: 1,
          duration: revealDuration,
          ease: variant === 'calm' ? EASE.outSoft : EASE.outCrisp,
          clearProps: 'clipPath',
          scrollTrigger: {
            trigger: wrapRef.current,
            start: SCROLL_DEFAULTS.start,
            once: true,
          },
        },
      );

      gsap.fromTo(
        imgRef.current,
        { scale: variant === 'calm' ? 1.05 : 1.09 },
        {
          scale: 1,
          duration: revealDuration + 0.2,
          ease: EASE.outSoft,
          scrollTrigger: {
            trigger: wrapRef.current,
            start: SCROLL_DEFAULTS.start,
            once: true,
          },
        },
      );

      if (parallax && parallaxFactor > 0) {
        const baseStrength =
          typeof parallax === 'number' ? parallax : PARALLAX_INTENSITY.standard;
        const scaledY = baseStrength * parallaxFactor;

        gsap.to(imgRef.current, {
          yPercent: scaledY,
          ease: EASE.linear,
          scrollTrigger: {
            trigger: wrapRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        });
      }
    }, wrapRef);

    return () => ctx.revert();
  }, [parallax, parallaxFactor, reducedMotion, variant]);

  return (
    <div ref={wrapRef} className={`relative overflow-hidden bg-[#081B48]/10 ${className}`}>
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading={loading}
        referrerPolicy="no-referrer"
        className={`h-full w-full object-cover transition-transform duration-500 ${imgClassName}`}
      />
      {captionNote && (
        <span className="absolute bottom-3 left-3 rounded-md bg-[#080808]/75 px-2.5 py-1 text-[10px] font-mono text-white/85 backdrop-blur-sm">
          {captionNote}
        </span>
      )}
    </div>
  );
};

export const ImageReveal = EditorialImage;

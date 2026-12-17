import { useEffect, useState } from 'react';
import { useReducedMotion } from './useReducedMotion';

export interface ResponsiveMotionState {
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isTouch: boolean;
  reducedMotion: boolean;
  canUseMagnetic: boolean;
  canUseParallax: boolean;
  parallaxFactor: number;
}

export function useResponsiveMotion(): ResponsiveMotionState {
  const reducedMotion = useReducedMotion();
  const [viewport, setViewport] = useState(() => {
    if (typeof window === 'undefined') {
      return { width: 1280, isCoarse: false };
    }
    return {
      width: window.innerWidth,
      isCoarse: window.matchMedia('(pointer: coarse)').matches,
    };
  });

  useEffect(() => {
    let rafId: number | null = null;
    const coarseMq = window.matchMedia('(pointer: coarse)');

    const update = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        setViewport({
          width: window.innerWidth,
          isCoarse: coarseMq.matches,
        });
      });
    };

    window.addEventListener('resize', update, { passive: true });
    coarseMq.addEventListener('change', update);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', update);
      coarseMq.removeEventListener('change', update);
    };
  }, []);

  const isMobile = viewport.width < 768;
  const isTablet = viewport.width >= 768 && viewport.width < 1024;
  const isDesktop = viewport.width >= 1024;

  return {
    isMobile,
    isTablet,
    isDesktop,
    isTouch: viewport.isCoarse,
    reducedMotion,
    canUseMagnetic: !reducedMotion && isDesktop && !viewport.isCoarse,
    canUseParallax: !reducedMotion,
    parallaxFactor: reducedMotion ? 0 : isMobile ? 0.35 : isTablet ? 0.65 : 1,
  };
}

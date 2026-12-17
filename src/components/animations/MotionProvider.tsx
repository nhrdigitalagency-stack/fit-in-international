import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { ResponsiveMotionState, useResponsiveMotion } from '../../hooks/useResponsiveMotion';

gsap.registerPlugin(ScrollTrigger, Flip);
gsap.config({ nullTargetWarn: false });

interface MotionContextValue extends ResponsiveMotionState {
  hasPlayedIntro: boolean;
  markIntroPlayed: () => void;
  isTransitioning: boolean;
  setIsTransitioning: (val: boolean) => void;
  registerLenis: (instance: Lenis | null) => void;
  lockScroll: (locked: boolean) => void;
  scrollToTarget: (target: string | number | HTMLElement, options?: { immediate?: boolean; offset?: number }) => void;
}

const MotionContext = createContext<MotionContextValue | null>(null);

export const MotionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const responsive = useResponsiveMotion();
  const [hasPlayedIntro, setHasPlayedIntro] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const lenisRef = useRef<Lenis | null>(null);
  const lockCountRef = useRef(0);

  const markIntroPlayed = useCallback(() => {
    setHasPlayedIntro(true);
  }, []);

  const registerLenis = useCallback((instance: Lenis | null) => {
    lenisRef.current = instance;
  }, []);

  const lockScroll = useCallback((locked: boolean) => {
    if (locked) {
      lockCountRef.current += 1;
      if (lockCountRef.current === 1) {
        document.documentElement.style.overflow = 'hidden';
        lenisRef.current?.stop();
      }
    } else {
      lockCountRef.current = Math.max(0, lockCountRef.current - 1);
      if (lockCountRef.current === 0) {
        document.documentElement.style.overflow = '';
        lenisRef.current?.start();
      }
    }
  }, []);

  const scrollToTarget = useCallback(
    (
      target: string | number | HTMLElement,
      options?: { immediate?: boolean; offset?: number },
    ) => {
      const offset = options?.offset ?? -84;
      const immediate = options?.immediate ?? responsive.reducedMotion;

      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, { offset, immediate });
        return;
      }

      if (typeof target === 'number') {
        window.scrollTo({ top: target, behavior: immediate ? 'auto' : 'smooth' });
        return;
      }

      const el =
        typeof target === 'string' ? (document.querySelector(target) as HTMLElement | null) : target;
      if (el) {
        const y = el.getBoundingClientRect().top + window.scrollY + offset;
        window.scrollTo({ top: Math.max(0, y), behavior: immediate ? 'auto' : 'smooth' });
      }
    },
    [responsive.reducedMotion],
  );

  // Respect global reduced-motion preference on GSAP timeline speeds when active
  useEffect(() => {
    if (responsive.reducedMotion) {
      ScrollTrigger.refresh();
    }
  }, [responsive.reducedMotion]);

  const value = useMemo<MotionContextValue>(
    () => ({
      ...responsive,
      hasPlayedIntro,
      markIntroPlayed,
      isTransitioning,
      setIsTransitioning,
      registerLenis,
      lockScroll,
      scrollToTarget,
    }),
    [
      responsive,
      hasPlayedIntro,
      markIntroPlayed,
      isTransitioning,
      registerLenis,
      lockScroll,
      scrollToTarget,
    ],
  );

  return <MotionContext.Provider value={value}>{children}</MotionContext.Provider>;
};

export function useMotionContext(): MotionContextValue {
  const ctx = useContext(MotionContext);
  if (!ctx) {
    throw new Error('useMotionContext must be used inside MotionProvider');
  }
  return ctx;
}

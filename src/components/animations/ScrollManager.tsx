import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useLocation, useNavigationType } from 'react-router-dom';
import { captureAndGetAttribution } from '../../lib/crm';
import { useMotionContext } from './MotionProvider';

gsap.registerPlugin(ScrollTrigger);

interface ScrollManagerProps {
  children: React.ReactNode;
}

const scrollMemory = new Map<string, number>();

export const ScrollManager: React.FC<ScrollManagerProps> = ({ children }) => {
  const location = useLocation();
  const navType = useNavigationType();
  const lenisRef = useRef<Lenis | null>(null);
  const pathRef = useRef(location.pathname);
  const { reducedMotion, isTouch, registerLenis, scrollToTarget } = useMotionContext();

  useEffect(() => {
    pathRef.current = location.pathname;
  }, [location.pathname]);

  useEffect(() => {
    captureAndGetAttribution(location.pathname);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (reducedMotion || isTouch) {
      registerLenis(null);
      const onNativeScroll = () => {
        scrollMemory.set(pathRef.current, window.scrollY);
      };
      window.addEventListener('scroll', onNativeScroll, { passive: true });
      ScrollTrigger.refresh();
      return () => {
        window.removeEventListener('scroll', onNativeScroll);
      };
    }

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;
    registerLenis(lenis);

    lenis.on('scroll', () => {
      ScrollTrigger.update();
      scrollMemory.set(pathRef.current, window.scrollY);
    });

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
      registerLenis(null);
    };
  }, [reducedMotion, isTouch, registerLenis]);

  useEffect(() => {
    if (typeof ResizeObserver === 'undefined') return;
    let timer: number | undefined;

    const ro = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        lenisRef.current?.resize();
        ScrollTrigger.refresh();
      }, 140);
    });

    ro.observe(document.body);
    return () => {
      window.clearTimeout(timer);
      ro.disconnect();
    };
  }, []);

  useEffect(() => {
    let attempts = 0;
    let pollTimer: number | undefined;
    const fragment = location.hash.slice(1);
    let targetId = fragment;

    try {
      targetId = decodeURIComponent(fragment);
    } catch {
      // Keep the literal fragment if it contains malformed encoding.
    }

    const tryHashScroll = () => {
      const el = document.getElementById(targetId);
      if (el) {
        const isServicesRoute =
          location.pathname === '/services' || location.pathname === '/en/services';
        const offset = isServicesRoute ? -124 : -86;
        scrollToTarget(el, { offset, immediate: reducedMotion });
        return true;
      }
      return false;
    };

    const runScroll = () => {
      if (targetId) {
        if (!tryHashScroll() && attempts < 8) {
          attempts += 1;
          pollTimer = window.setTimeout(runScroll, 80);
          return;
        }
      } else if (navType === 'POP') {
        const savedY = scrollMemory.get(location.pathname) ?? 0;
        scrollToTarget(savedY, { immediate: true, offset: 0 });
      } else {
        scrollToTarget(0, { immediate: true, offset: 0 });
      }
      ScrollTrigger.refresh();
    };

    pollTimer = window.setTimeout(runScroll, 90);

    return () => {
      if (pollTimer) window.clearTimeout(pollTimer);
    };
  }, [location.pathname, location.hash, navType, reducedMotion, scrollToTarget]);

  return <>{children}</>;
};

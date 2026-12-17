import { DependencyList, RefObject, useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from './useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export function useScrollAnimation(
  scopeRef: RefObject<HTMLElement | null>,
  setup: (ctx: gsap.Context) => void,
  deps: DependencyList = [],
) {
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const scope = scopeRef.current;
    if (reducedMotion || !scope) return;

    let ctx: gsap.Context | null = null;
    try {
      ctx = gsap.context((self) => {
        setup(self);
      }, scopeRef);
    } catch {
      // Ensure elements never remain hidden if GSAP fails
      scope.querySelectorAll<HTMLElement>('[style*="opacity: 0"]').forEach((el) => {
        el.style.opacity = '1';
      });
    }

    return () => {
      ctx?.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion, ...deps]);
}

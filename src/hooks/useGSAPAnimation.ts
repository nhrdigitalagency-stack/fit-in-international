import { DependencyList, RefObject, useEffect } from 'react';
import gsap from 'gsap';
import { useReducedMotion } from './useReducedMotion';

export function useGSAPAnimation(
  scopeRef: RefObject<HTMLElement | null>,
  callback: (ctx: gsap.Context) => void,
  deps: DependencyList = [],
) {
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !scopeRef.current) return;

    const ctx = gsap.context((self) => {
      callback(self);
    }, scopeRef);

    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion, ...deps]);
}

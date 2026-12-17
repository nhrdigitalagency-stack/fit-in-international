import { useEffect, useRef, type RefObject } from 'react';
import gsap from 'gsap';
import { MM_QUERIES } from '../../animations/config';

export function PageHeroDepth({ hostRef }: { hostRef: RefObject<HTMLDivElement | null> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    if (!canvas || !host) return;

    const media = gsap.matchMedia();
    media.add(`${MM_QUERIES.desktopFine} and (prefers-reduced-motion: no-preference)`, () => {
      let cancelled = false;
      let dispose: (() => void) | undefined;
      const observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        void import('./heroOrbit')
          .then(({ mountHeroOrbit }) => {
            if (!cancelled) dispose = mountHeroOrbit(canvas, host);
          })
          .catch(() => {
            // The decorative CSS orbit remains visible if the 3D scene cannot load.
          });
      });
      observer.observe(host);

      return () => {
        cancelled = true;
        observer.disconnect();
        dispose?.();
      };
    });

    return () => media.revert();
  }, [hostRef]);

  return (
    <div className="page-hero-depth" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}

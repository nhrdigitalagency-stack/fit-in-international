import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLocation } from 'react-router-dom';
import { MOTION_DURATION } from '../../animations/config';
import { EASE } from '../../animations/easings';
import { useMotionContext } from './MotionProvider';

gsap.registerPlugin(ScrollTrigger);

interface PageTransitionProps {
  children: React.ReactNode;
}

export const PageTransition: React.FC<PageTransitionProps> = ({ children }) => {
  const location = useLocation();
  const contentRef = useRef<HTMLDivElement>(null);
  const curtainRef = useRef<HTMLDivElement>(null);
  const isFirstMountRef = useRef(true);
  const { reducedMotion, setIsTransitioning } = useMotionContext();

  useEffect(() => {
    if (isFirstMountRef.current) {
      isFirstMountRef.current = false;
      return;
    }

    if (reducedMotion || !contentRef.current || !curtainRef.current) {
      ScrollTrigger.refresh();
      return;
    }

    setIsTransitioning(true);

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          setIsTransitioning(false);
          ScrollTrigger.refresh();
        },
      });

      // Signature dark navy wipe-reveal curtain matching FIT IN palette (zero white flash)
      tl.set(curtainRef.current, {
        scaleY: 1,
        transformOrigin: 'top center',
        opacity: 1,
      })
        .fromTo(
          contentRef.current,
          { opacity: 0.4, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: MOTION_DURATION.pageCurtainOut,
            ease: EASE.out,
            clearProps: 'transform,opacity',
          },
          0.08,
        )
        .to(
          curtainRef.current,
          {
            scaleY: 0,
            transformOrigin: 'top center',
            duration: MOTION_DURATION.pageCurtainOut,
            ease: EASE.inOut,
          },
          0.04,
        );
    });

    return () => {
      ctx.revert();
      setIsTransitioning(false);
    };
  }, [location.pathname, reducedMotion, setIsTransitioning]);

  return (
    <div className="relative">
      <div
        ref={curtainRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[45] bg-[#081B48] origin-top scale-y-0"
      />
      <div ref={contentRef}>{children}</div>
    </div>
  );
};

import { useMotionContext } from '../components/animations/MotionProvider';

export function usePageTransition() {
  const { isTransitioning, hasPlayedIntro, markIntroPlayed, scrollToTarget, lockScroll } =
    useMotionContext();

  return {
    isTransitioning,
    hasPlayedIntro,
    markIntroPlayed,
    scrollToTarget,
    lockScroll,
  };
}

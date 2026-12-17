import gsap from 'gsap';
import { MOTION_DURATION, MOTION_STAGGER } from './config';
import { EASE } from './easings';

export interface HomeHeroTargets {
  glowEl: HTMLElement | null;
  titleLines: NodeListOf<Element> | HTMLElement[] | HTMLElement | null;
  athleteEl: HTMLElement | null;
  microFacts: NodeListOf<Element> | HTMLElement[] | null;
  actionsEl: HTMLElement | null;
  subtitleEl: HTMLElement | null;
  clinicCardEl: HTMLElement | null;
}

export function buildHomeHeroTimeline(
  targets: HomeHeroTargets,
  options: { isInitialVisit: boolean },
): gsap.core.Timeline {
  const tl = gsap.timeline({
    defaults: { ease: EASE.outCrisp },
  });

  const {
    glowEl,
    titleLines,
    athleteEl,
    microFacts,
    actionsEl,
    subtitleEl,
    clinicCardEl,
  } = targets;

  if (options.isInitialVisit) {
    // Synchronized Level 1 entry: inner glow settles without moving outer shell behind fixed header
    if (glowEl) {
      tl.fromTo(
        glowEl,
        { opacity: 0.45, scale: 0.96 },
        { opacity: 1, scale: 1, duration: 0.9, ease: EASE.outSoft, clearProps: 'transform' },
        0,
      );
    }

    if (titleLines) {
      tl.fromTo(
        titleLines,
        { yPercent: 105, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.88,
          stagger: MOTION_STAGGER.lines,
          ease: EASE.outCrisp,
          clearProps: 'transform',
        },
        0.16,
      );
    }

    if (athleteEl) {
      tl.fromTo(
        athleteEl,
        { y: 34, scale: 0.95, opacity: 0 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.9,
          ease: EASE.expo,
          clearProps: 'transform',
        },
        0.34,
      );
    }

    if (microFacts && (microFacts as NodeListOf<Element>).length !== 0) {
      tl.fromTo(
        microFacts,
        { y: 12, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.06,
          duration: 0.55,
          ease: EASE.outSoft,
          clearProps: 'transform',
        },
        0.58,
      );
    }

    if (actionsEl) {
      tl.fromTo(
        actionsEl,
        { y: 16, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.58, ease: EASE.out, clearProps: 'transform' },
        0.68,
      );
    }

    if (subtitleEl) {
      tl.fromTo(
        subtitleEl,
        { y: 14, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.56, ease: EASE.out, clearProps: 'transform' },
        0.74,
      );
    }

    if (clinicCardEl) {
      tl.fromTo(
        clinicCardEl,
        { y: 20, scale: 0.97, opacity: 0 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.68,
          ease: EASE.expo,
          clearProps: 'transform',
        },
        0.8,
      );
    }
  } else {
    if (titleLines) {
      tl.fromTo(
        titleLines,
        { yPercent: 55, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: MOTION_DURATION.base,
          stagger: 0.05,
          ease: EASE.outCrisp,
          clearProps: 'transform',
        },
        0.04,
      );
    }

    if (athleteEl) {
      tl.fromTo(
        athleteEl,
        { y: 22, scale: 0.97, opacity: 0 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: MOTION_DURATION.base,
          ease: EASE.out,
          clearProps: 'transform',
        },
        0.1,
      );
    }

    const secondary = [actionsEl, subtitleEl, clinicCardEl].filter(Boolean) as HTMLElement[];
    if (secondary.length > 0) {
      tl.fromTo(
        secondary,
        { y: 12, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.06,
          duration: 0.48,
          ease: EASE.out,
          clearProps: 'transform',
        },
        0.18,
      );
    }
  }

  return tl;
}

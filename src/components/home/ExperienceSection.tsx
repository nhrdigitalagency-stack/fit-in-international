import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PARALLAX_INTENSITY, SCROLL_DEFAULTS } from '../../animations/config';
import { EASE } from '../../animations/easings';
import { MEDIA_ASSETS } from '../../config/media';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import { Lang } from '../../types';
import { AnimatedText } from '../animations/AnimatedText';
import { MagneticButton } from '../animations/MagneticButton';
import { useMotionContext } from '../animations/MotionProvider';

gsap.registerPlugin(ScrollTrigger);

interface ExperienceSectionProps {
  lang: Lang;
  onBookVisit: () => void;
}

export const ExperienceSection: React.FC<ExperienceSectionProps> = ({
  lang,
  onBookVisit,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const bgImgRef = useRef<HTMLImageElement>(null);
  const { parallaxFactor } = useMotionContext();

  useScrollAnimation(
    sectionRef,
    () => {
      if (frameRef.current) {
        gsap.fromTo(
          frameRef.current,
          { scale: 0.97, opacity: 0.75 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.85,
            ease: EASE.outSoft,
            clearProps: 'transform',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: SCROLL_DEFAULTS.start,
              once: true,
            },
          },
        );
      }

      gsap.fromTo(
        '.exp-reveal',
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.08,
          duration: 0.68,
          ease: EASE.out,
          clearProps: 'transform',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: SCROLL_DEFAULTS.start,
            once: true,
          },
        },
      );

      gsap.fromTo(
        '.exp-progress-fill',
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: EASE.linear,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 78%',
            end: 'bottom 52%',
            scrub: 0.25,
          },
        },
      );

      if (bgImgRef.current && parallaxFactor > 0) {
        gsap.to(bgImgRef.current, {
          yPercent: PARALLAX_INTENSITY.deep * parallaxFactor,
          ease: EASE.linear,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        });
      }
    },
    [parallaxFactor],
  );

  const attributes =
    lang === 'fr'
      ? [
          { num: '01', label: 'Infrastructures soignées' },
          { num: '02', label: 'Accompagnement attentif' },
          { num: '03', label: 'Confort & calme thermique' },
          { num: '04', label: 'Expérience membre intégrée' },
        ]
      : [
          { num: '01', label: 'Refined facilities' },
          { num: '02', label: 'Attentive coaching' },
          { num: '03', label: 'Thermal calm & comfort' },
          { num: '04', label: 'Integrated member flow' },
        ];

  return (
    <section
      ref={sectionRef}
      className="bg-[#FFFFFF] dark:bg-[#060911] px-3 sm:px-6 py-6 transition-colors duration-300"
    >
      <div
        ref={frameRef}
        className="relative mx-auto max-w-[1360px] overflow-hidden rounded-[28px] sm:rounded-[34px] bg-[#081B48] text-white min-h-[480px] flex flex-col justify-between p-7 sm:p-12 lg:p-16"
      >
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
          <img
            ref={bgImgRef}
            src={MEDIA_ASSETS.facilities.wellnessSauna}
            alt={lang === 'fr' ? 'Banquettes en bois du sauna FIT IN' : 'Wooden benches inside the FIT IN sauna'}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="h-[118%] w-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#081B48] via-[#081B48]/85 to-[#081B48]/55" />
        </div>

        <div className="relative z-10 max-w-2xl">
          <p className="exp-reveal font-mono text-[11px] uppercase tracking-[0.2em] text-[#7BB0FF]">
            {lang === 'fr' ? 'L’EXPÉRIENCE FIT IN' : 'THE FIT IN EXPERIENCE'}
          </p>
          <AnimatedText mode="mask" className="mt-3">
            <h2
              className="font-light tracking-[-0.03em] leading-[1.02] text-white"
              style={{ fontSize: 'clamp(2rem, 4.4vw, 3.6rem)' }}
            >
              {lang === 'fr'
                ? 'Un standard d’accueil et d’exigence pensé pour votre rythme.'
                : 'A standard of hospitality and focus designed around your rhythm.'}
            </h2>
          </AnimatedText>
          <p className="exp-reveal mt-5 text-sm sm:text-base leading-relaxed text-white/80 max-w-xl">
            {lang === 'fr'
              ? 'De l’intensité du plateau sportif au silence réparateur du sauna, du conseil de notre équipe jusqu’aux échanges au Coffee Shop, chaque transition est fluide.'
              : 'From focused strength work on the gym floor to quiet heat recovery, attentive guidance and unhurried moments in the Coffee Shop, every transition feels effortless.'}
          </p>
        </div>

        <div className="relative z-10 mt-12">
          <div aria-hidden="true" className="relative h-px w-full bg-white/15 mb-8 overflow-hidden">
            <div className="exp-progress-fill h-full w-full origin-left bg-[#7BB0FF]" />
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5 items-end">
            {attributes.map((attr) => (
              <div key={attr.num} className="exp-reveal">
                <p className="font-mono text-[11px] text-white/60">{attr.num}</p>
                <p className="mt-1 text-sm font-medium text-white">{attr.label}</p>
              </div>
            ))}

            <div className="exp-reveal lg:text-right">
              <MagneticButton strength={5}>
                <button
                  type="button"
                  onClick={onBookVisit}
                  className="rounded-full bg-white px-6 py-3 text-xs font-semibold text-[#081B48] hover:bg-white/90 transition-colors cursor-pointer"
                >
                  {lang === 'fr' ? 'Visiter le club' : 'Schedule a Tour'}
                </button>
              </MagneticButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

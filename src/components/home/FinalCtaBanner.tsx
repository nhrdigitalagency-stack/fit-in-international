import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import { SCROLL_DEFAULTS } from '../../animations/config';
import { EASE } from '../../animations/easings';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import { Lang } from '../../types';
import { AnimatedText } from '../animations/AnimatedText';
import { MagneticButton } from '../animations/MagneticButton';

gsap.registerPlugin(ScrollTrigger);

interface FinalCtaBannerProps {
  lang: Lang;
  onBecomeMember: () => void;
  onBookVisit: () => void;
}

export const FinalCtaBanner: React.FC<FinalCtaBannerProps> = ({
  lang,
  onBecomeMember,
  onBookVisit,
}) => {
  const ref = useRef<HTMLElement>(null);

  useScrollAnimation(ref, () => {
    gsap.fromTo(
      '.cta-banner-shell',
      { scale: 0.97, opacity: 0.85 },
      {
        scale: 1,
        opacity: 1,
        duration: 0.82,
        ease: EASE.outSoft,
        clearProps: 'transform',
        scrollTrigger: {
          trigger: ref.current,
          start: SCROLL_DEFAULTS.start,
          once: true,
        },
      },
    );

    gsap.fromTo(
      '.cta-banner-anim',
      { y: 22, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        stagger: 0.09,
        duration: 0.68,
        ease: EASE.out,
        clearProps: 'transform',
        scrollTrigger: {
          trigger: ref.current,
          start: SCROLL_DEFAULTS.start,
          once: true,
        },
      },
    );
  });

  return (
    <section ref={ref} className="bg-[#FFFFFF] dark:bg-[#060911] px-3 sm:px-6 py-10 sm:py-14 transition-colors duration-300">
      <div className="cta-banner-shell volta-cta-gradient mx-auto max-w-[1360px] rounded-[28px] sm:rounded-[34px] p-8 sm:p-14 lg:p-16 text-white">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="cta-banner-anim font-mono text-[11px] uppercase tracking-[0.2em] text-white/75">
              FIT IN INTERNATIONAL · YAOUNDÉ
            </p>
            <AnimatedText mode="mask" className="mt-3">
              <h2
                className="font-light uppercase tracking-[-0.04em] leading-[0.94] text-white"
                style={{ fontSize: 'clamp(2.35rem, 5.6vw, 4.9rem)' }}
              >
                {lang === 'fr'
                  ? 'LE MEILLEUR DE VOUS COMMENCE ICI.'
                  : 'YOUR BEST SELF STARTS HERE.'}
              </h2>
            </AnimatedText>
          </div>

          <div className="cta-banner-anim lg:col-span-4 space-y-5">
            <p className="text-sm leading-relaxed text-white/80">
              {lang === 'fr'
                ? 'Choisissez votre abonnement ou planifiez une visite privée de nos installations avec notre équipe.'
                : 'Select your membership package or schedule a guided club tour with our reception team.'}
            </p>
            <div className="flex flex-wrap gap-3">
              <MagneticButton strength={6}>
                <button
                  type="button"
                  onClick={onBecomeMember}
                  className="group inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-semibold text-[#081B48] hover:bg-white/90 transition-colors cursor-pointer"
                >
                  <span>{lang === 'fr' ? 'Devenir membre' : 'Join Now'}</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </button>
              </MagneticButton>
              <button
                type="button"
                onClick={onBookVisit}
                className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3 text-xs font-medium text-white hover:bg-white/20 transition-colors cursor-pointer"
              >
                <span>{lang === 'fr' ? 'Réserver une visite' : 'Book a Visit'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

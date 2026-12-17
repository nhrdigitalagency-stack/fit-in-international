import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SCROLL_DEFAULTS } from '../../animations/config';
import { EASE } from '../../animations/easings';
import { createHairlineDraw } from '../../animations/scroll';
import { MEDIA_ASSETS } from '../../config/media';
import { localizePath } from '../../config/routes';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import { Lang } from '../../types';
import { AnimatedText } from '../animations/AnimatedText';
import { EditorialImage } from '../animations/EditorialImage';
import { MagneticButton } from '../animations/MagneticButton';

gsap.registerPlugin(ScrollTrigger);

interface HomeIntroSectionProps {
  lang: Lang;
}

export const HomeIntroSection: React.FC<HomeIntroSectionProps> = ({ lang }) => {
  const sectionRef = useRef<HTMLElement>(null);

  useScrollAnimation(sectionRef, () => {
    gsap.fromTo(
      '.intro-tag',
      { x: -20, opacity: 0 },
      {
        x: 0,
        opacity: 1,
        duration: 0.65,
        ease: EASE.out,
        clearProps: 'transform',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: SCROLL_DEFAULTS.start,
          once: true,
        },
      },
    );

    const hairlineEl = sectionRef.current?.querySelector('.intro-hairline');
    if (hairlineEl) {
      createHairlineDraw(hairlineEl, hairlineEl, 0.08);
    }

    gsap.fromTo(
      '.intro-pillar',
      { y: 22, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        stagger: 0.085,
        duration: 0.62,
        ease: EASE.out,
        clearProps: 'transform',
        scrollTrigger: {
          trigger: '.intro-pillars-grid',
          start: SCROLL_DEFAULTS.start,
          once: true,
        },
      },
    );

    gsap.fromTo(
      '.intro-badge-float',
      { y: 18, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.65,
        delay: 0.25,
        ease: EASE.expo,
        clearProps: 'transform',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: SCROLL_DEFAULTS.start,
          once: true,
        },
      },
    );
  });

  const pillars =
    lang === 'fr'
      ? [
          { num: '01', title: 'Fitness', desc: 'Plateau de musculation, cardio et cours collectifs encadrés.' },
          { num: '02', title: 'Wellness', desc: 'Sauna et hammam séparés pour la récupération et l’équilibre.' },
          { num: '03', title: 'Santé', desc: 'Clinique intégrée : infusions de vitamines, suppléments et soins.' },
          { num: '04', title: 'Lifestyle', desc: 'Coffee shop, lobby confidentiel et salle de réunion équipée.' },
        ]
      : [
          { num: '01', title: 'Fitness', desc: 'Strength training floor, cardio stations and coached group studios.' },
          { num: '02', title: 'Wellness', desc: 'Separate Sauna and Hammam suites for recovery and balance.' },
          { num: '03', title: 'Care', desc: 'Integrated Clinic: vitamin infusions, supplements and whitening.' },
          { num: '04', title: 'Lifestyle', desc: 'Coffee shop, quiet Lobby lounge and equipped 7-seat meeting room.' },
        ];

  return (
    <section
      id="about"
      ref={sectionRef}
      className="bg-[#F2F2F4] dark:bg-[#0D1322] text-[#080808] dark:text-[#F4F6FB] py-16 sm:py-24 px-5 sm:px-8 transition-colors duration-300"
    >
      <div className="mx-auto max-w-[1320px] grid gap-12 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5">
          <div className="relative overflow-hidden rounded-[28px] bg-[#081B48] aspect-[4/5]">
            <EditorialImage
              src={MEDIA_ASSETS.facilities.lounge}
              alt={lang === 'fr' ? 'Salon du club FIT IN International' : 'FIT IN International club lounge'}
              className="h-full w-full"
              variant="vertical"
              parallax
            />
            <div
              aria-hidden="true"
              className="absolute top-0 right-0 h-16 w-24 rounded-bl-[24px] bg-[#F2F2F4] dark:bg-[#0D1322] transition-colors duration-300"
            />
            <div className="intro-badge-float absolute bottom-4 right-4 rounded-xl bg-[#080808]/85 px-4 py-3 text-white backdrop-blur-md border border-white/10">
              <p className="text-xs font-medium">FIT IN INTERNATIONAL</p>
              <p className="mt-0.5 text-[11px] text-white/75">Yaoundé · Cameroun</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 lg:pl-8">
          <p className="intro-tag font-mono text-[11px] uppercase tracking-wider text-[#2463BF] dark:text-[#7BB0FF]">
            {lang === 'fr' ? 'INTRODUCTION FIT IN' : 'WELCOME TO FIT IN'}
          </p>

          <AnimatedText key={lang} mode="scroll-color" className="mt-3">
            <h2 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-light leading-[1.12] tracking-[-0.03em] text-[#080808] dark:text-[#F4F6FB]">
              {lang === 'fr'
                ? 'Bien plus qu’une salle de sport : '
                : 'More than a gym: '}
              <span className="text-[#17498C] dark:text-[#8CBAFF]">
                {lang === 'fr'
                  ? 'une adresse unique à Yaoundé réunissant performance, détente, santé et art de vivre.'
                  : 'one Yaoundé destination uniting training, thermal calm, clinical care and lifestyle.'}
              </span>
            </h2>
          </AnimatedText>

          <div aria-hidden="true" className="intro-hairline mt-9 h-px w-full bg-[#080808]/12 dark:bg-white/12" />

          <div className="intro-pillars-grid pt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2">
            {pillars.map((item) => (
              <div key={item.num} className="intro-pillar space-y-1.5">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-mono text-xs text-[#8A8D98] dark:text-[#7F8BA3]">{item.num}</span>
                  <h3 className="text-base font-medium text-[#080808] dark:text-[#F4F6FB]">{item.title}</h3>
                </div>
                <p className="text-xs sm:text-sm leading-relaxed text-[#5E626E] dark:text-[#94A3B8]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-9">
            <MagneticButton strength={5}>
              <Link
                to={localizePath('/a-propos', lang)}
                className="group inline-flex items-center gap-2.5 rounded-full bg-[#080808] dark:bg-white px-6 py-3.5 text-xs font-medium text-white dark:text-[#081B48] hover:bg-[#081B48] dark:hover:bg-[#E2E8F0] transition-colors"
              >
                <span>{lang === 'fr' ? 'Découvrir FIT IN' : 'Discover FIT IN'}</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </MagneticButton>
          </div>
        </div>
      </div>
    </section>
  );
};

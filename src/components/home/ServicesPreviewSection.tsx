import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SCROLL_DEFAULTS } from '../../animations/config';
import { EASE } from '../../animations/easings';
import { localizePath } from '../../config/routes';
import { SERVICES_UNIVERSES } from '../../data/services';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import { Lang } from '../../types';
import { AnimatedText } from '../animations/AnimatedText';

gsap.registerPlugin(ScrollTrigger);

interface ServicesPreviewSectionProps {
  lang: Lang;
}

export const ServicesPreviewSection: React.FC<ServicesPreviewSectionProps> = ({ lang }) => {
  const sectionRef = useRef<HTMLElement>(null);

  useScrollAnimation(sectionRef, () => {
    gsap.utils.toArray<HTMLElement>('.srv-card', sectionRef.current ?? undefined).forEach((card, index) => {
      gsap.fromTo(
        card,
        { clipPath: 'inset(0% 0% 12% 0% round 26px)', opacity: 0.45, y: 28 },
        {
          clipPath: 'inset(0% 0% 0% 0% round 26px)',
          opacity: 1,
          y: 0,
          delay: (index % 2) * 0.10,
          duration: 0.86,
          ease: EASE.outCrisp,
          clearProps: 'transform,opacity,clipPath',
          scrollTrigger: { trigger: card, start: SCROLL_DEFAULTS.start, once: true },
        },
      );
    });
  });

  return (
    <section
      id="services-preview"
      ref={sectionRef}
      className="bg-[#FFFFFF] dark:bg-[#060911] text-[#080808] dark:text-[#F4F6FB] py-16 sm:py-24 px-5 sm:px-8 transition-colors duration-300"
    >
      <div className="mx-auto max-w-[1320px]">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#8A8D98] dark:text-[#7F8BA3]">
              {lang === 'fr' ? 'CINQ UNIVERS · UN MÊME LIEU' : 'FIVE UNIVERSES · ONE ADDRESS'}
            </p>
            <AnimatedText key={lang} mode="scroll-color" className="mt-2">
              <h2 className="text-4xl sm:text-5xl font-light tracking-[-0.03em] leading-[1.06] text-[#080808] dark:text-[#F4F6FB]">
                {lang === 'fr' ? 'Nos espaces,' : 'Five Worlds,'}{' '}
                <span className="text-[#17498C] dark:text-[#8CBAFF]">
                  {lang === 'fr' ? 'pensés pour durer.' : 'Under One Roof.'}
                </span>
              </h2>
            </AnimatedText>
          </div>

          <Link
            to={localizePath('/services', lang)}
            className="group inline-flex items-center gap-2 rounded-full bg-[#081B48] dark:bg-[#2463BF] px-6 py-3 text-xs font-medium text-white hover:bg-[#2463BF] dark:hover:bg-[#3A7AE0] transition-colors self-start md:self-auto"
          >
            <span>
              {lang === 'fr' ? 'Découvrir tous nos services' : 'Explore All Services'}
            </span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-12">
          {SERVICES_UNIVERSES.map((srv, idx) => {
            const isLead = idx < 2;
            const colClass = isLead
              ? 'lg:col-span-6 aspect-[16/11]'
              : 'lg:col-span-4 aspect-[4/4.3]';
            return (
              <Link
                key={srv.id}
                to={localizePath(`/services#${srv.anchor}`, lang)}
                className={`srv-card media-hover relative overflow-hidden rounded-[26px] bg-[#081B48] ${colClass}`}
              >
                {srv.image ? (
                  <img
                    src={srv.image}
                    alt={srv.title[lang]}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="media-hover-image h-full w-full object-cover"
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="media-hover-image volta-hero-gradient h-full w-full flex items-center justify-center p-8"
                  >
                    <span className="font-light tracking-[-0.05em] text-7xl text-white/12 select-none">
                      {srv.num}
                    </span>
                  </div>
                )}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080808]/90 via-[#080808]/25 to-transparent"
                />
                <div
                  aria-hidden="true"
                  className="absolute top-0 right-0 h-12 w-20 rounded-bl-[20px] bg-[#FFFFFF] dark:bg-[#060911] transition-colors duration-300"
                />
                <span className="absolute top-4 left-5 font-mono text-xs text-white/85">
                  {srv.num}
                </span>
                <div className="media-hover-caption absolute inset-x-0 bottom-0 p-6 text-white">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-white/70">
                    {srv.eyebrow[lang]}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between gap-4">
                    <h3 className="text-xl font-medium tracking-tight">{srv.title[lang]}</h3>
                    <ArrowRight
                      className="media-hover-arrow h-4 w-4 shrink-0 text-white/80"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-white/75 line-clamp-2 max-w-md">
                    {srv.shortDesc[lang]}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};

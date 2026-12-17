import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SCROLL_DEFAULTS } from '../../animations/config';
import { EASE } from '../../animations/easings';
import { localizePath } from '../../config/routes';
import { CLUB_EVENTS, computeEventTemporalState } from '../../data/events';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import { Lang } from '../../types';
import { AnimatedText } from '../animations/AnimatedText';

gsap.registerPlugin(ScrollTrigger);

interface EventsPreviewSectionProps {
  lang: Lang;
}

export const EventsPreviewSection: React.FC<EventsPreviewSectionProps> = ({ lang }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const eventsWithState = CLUB_EVENTS.map((event) => ({
    event,
    temporal: computeEventTemporalState(event),
  }));

  const upcomingOrActive = eventsWithState.filter(
    (e) => e.temporal.status === 'upcoming' || e.temporal.status === 'ongoing',
  );
  const displayItems = upcomingOrActive.length > 0 ? upcomingOrActive : eventsWithState;
  const showingPastArchives = upcomingOrActive.length === 0;

  useScrollAnimation(sectionRef, () => {
    gsap.fromTo(
      '.evt-prev-card',
      { y: 28, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        stagger: 0.12,
        duration: 0.72,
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
      '.evt-monumental-day',
      { yPercent: 80, opacity: 0 },
      {
        yPercent: 0,
        opacity: 1,
        stagger: 0.12,
        duration: 0.78,
        delay: 0.12,
        ease: EASE.outCrisp,
        clearProps: 'transform',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: SCROLL_DEFAULTS.start,
          once: true,
        },
      },
    );
  });

  if (displayItems.length === 0) return null;

  const eventsRoute = localizePath('/evenements', lang);

  return (
    <section
      ref={sectionRef}
      className="bg-[#FFFFFF] dark:bg-[#060911] text-[#080808] dark:text-[#F4F6FB] py-16 sm:py-24 px-5 sm:px-8 transition-colors duration-300"
    >
      <div className="mx-auto max-w-[1320px]">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#8A8D98] dark:text-[#7F8BA3]">
              {showingPastArchives
                ? lang === 'fr'
                  ? 'RÉTROSPECTIVE & COMMUNAUTÉ'
                  : 'ARCHIVE & COMMUNITY'
                : lang === 'fr'
                  ? 'AGENDA & COMMUNAUTÉ'
                  : 'EVENTS & COMMUNITY'}
            </p>
            <AnimatedText mode="mask" className="mt-2">
              <h2 className="text-4xl sm:text-5xl font-light tracking-[-0.03em] leading-[1.06] text-[#080808] dark:text-[#F4F6FB]">
                {showingPastArchives
                  ? lang === 'fr'
                    ? 'Éditions récentes FIT IN.'
                    : 'Recent FIT IN Moments.'
                  : lang === 'fr'
                    ? 'Temps forts FIT IN.'
                    : 'FIT IN Moments.'}
              </h2>
            </AnimatedText>
          </div>

          <Link
            to={eventsRoute}
            className="group inline-flex items-center gap-2 rounded-full border border-[#080808]/15 dark:border-white/20 px-6 py-3 text-xs font-medium text-[#080808] dark:text-[#F4F6FB] hover:bg-[#080808] dark:hover:bg-white hover:text-white dark:hover:text-[#081B48] transition-colors self-start md:self-auto"
          >
            <span>{lang === 'fr' ? 'Tous les événements' : 'View All Events'}</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {displayItems.map(({ event: ev, temporal }) => (
            <Link
              key={ev.id}
              to={eventsRoute}
              className="evt-prev-card group flex flex-col sm:flex-row overflow-hidden rounded-[26px] bg-[#F2F2F4] dark:bg-[#101625] border border-[#080808]/5 dark:border-white/10 hover:border-[#081B48]/20 dark:hover:border-[#7BB0FF]/40 transition-all duration-300 hover:-translate-y-1"
            >
              <div className="sm:w-44 shrink-0 bg-[#081B48] text-white p-6 flex flex-col justify-between overflow-hidden">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#7BB0FF]">
                  {ev.monthYear[lang]}
                </span>
                <span className="overflow-hidden mt-4 sm:mt-0">
                  <span className="evt-monumental-day block text-5xl font-light tracking-tight tabular-nums">
                    {ev.dayMonumental}
                  </span>
                </span>
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-wider">
                    <span className="text-[#2463BF] dark:text-[#7BB0FF]">{ev.category[lang]}</span>
                    {temporal.status === 'past' && (
                      <span className="rounded-full bg-[#080808]/8 dark:bg-white/10 px-2 py-0.5 text-[#5E626E] dark:text-[#94A3B8]">
                        {lang === 'fr' ? 'Édition passée' : 'Past edition'}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1.5 text-xl font-medium text-[#080808] dark:text-[#F4F6FB] group-hover:text-[#081B48] dark:group-hover:text-[#7BB0FF] transition-colors">
                    {ev.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#5E626E] dark:text-[#94A3B8]">
                    {ev.shortDesc[lang]}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#081B48] dark:text-[#7BB0FF]">
                  {lang === 'fr' ? 'Consulter le récapitulatif' : 'Read event summary'}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

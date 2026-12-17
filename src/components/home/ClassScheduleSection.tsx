import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, CalendarClock } from 'lucide-react';
import { SCROLL_DEFAULTS } from '../../animations/config';
import { EASE } from '../../animations/easings';
import {
  CONFIRMED_WEEKLY_SESSIONS,
  DISCIPLINE_FILTERS,
  DayKey,
  SCHEDULE_CONFIRMED,
  SCHEDULE_DAYS,
  STUDIO_DISCIPLINES,
} from '../../data/schedule';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import { Lang } from '../../types';
import { AnimatedText } from '../animations/AnimatedText';
import { useMotionContext } from '../animations/MotionProvider';

gsap.registerPlugin(ScrollTrigger, Flip);

interface ClassScheduleSectionProps {
  lang: Lang;
  onBookClass: (label: string) => void;
}

export const ClassScheduleSection: React.FC<ClassScheduleSectionProps> = ({
  lang,
  onBookClass,
}) => {
  const [selectedDay, setSelectedDay] = useState<DayKey>('lun');
  const [selectedDiscipline, setSelectedDiscipline] = useState<string>('Tous');
  const sectionRef = useRef<HTMLElement>(null);
  const rowsWrapRef = useRef<HTMLDivElement>(null);
  const dayPillFlipState = useRef<Flip.FlipState | null>(null);
  const hasInteractedRef = useRef(false);
  const { reducedMotion } = useMotionContext();

  useScrollAnimation(sectionRef, () => {
    gsap.fromTo(
      '.sched-anim',
      { y: 24, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        stagger: 0.08,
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
  });

  useLayoutEffect(() => {
    if (reducedMotion || !dayPillFlipState.current) {
      dayPillFlipState.current = null;
      return;
    }

    Flip.from(dayPillFlipState.current, {
      duration: 0.36,
      ease: EASE.expo,
    });
    dayPillFlipState.current = null;
  }, [selectedDay, reducedMotion]);

  useEffect(() => {
    if (!hasInteractedRef.current) {
      hasInteractedRef.current = true;
      return;
    }
    if (reducedMotion || !rowsWrapRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.sched-row-item',
        { y: 10, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.03,
          duration: 0.28,
          ease: EASE.out,
          clearProps: 'transform',
        },
      );
    }, rowsWrapRef);

    return () => ctx.revert();
  }, [selectedDay, selectedDiscipline, reducedMotion]);

  const handleSelectDay = (key: DayKey) => {
    if (key === selectedDay) return;
    if (!reducedMotion && sectionRef.current) {
      const pill = sectionRef.current.querySelector('.active-day-pill');
      if (pill) {
        dayPillFlipState.current = Flip.getState(pill);
      }
    }
    setSelectedDay(key);
  };

  const daySessions = CONFIRMED_WEEKLY_SESSIONS.filter((s) => s.day === selectedDay);
  const filteredSessions =
    selectedDiscipline === 'Tous'
      ? daySessions
      : daySessions.filter((s) => s.discipline === selectedDiscipline);

  const visibleDisciplines =
    selectedDiscipline === 'Tous'
      ? STUDIO_DISCIPLINES
      : STUDIO_DISCIPLINES.filter((d) => d.name === selectedDiscipline);

  return (
    <section
      id="schedule"
      ref={sectionRef}
      className="bg-[#F2F2F4] dark:bg-[#0D1322] text-[#080808] dark:text-[#F4F6FB] py-16 sm:py-24 px-5 sm:px-8 transition-colors duration-300"
    >
      <div className="mx-auto max-w-[1320px]">
        <div className="sched-anim grid gap-6 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#8A8D98] dark:text-[#7F8BA3]">
              {lang === 'fr' ? 'PLANNING DES COURS' : 'CLASS SCHEDULE'}
            </p>
            <AnimatedText key={lang} mode="scroll-color" className="mt-2">
              <h2 className="text-4xl sm:text-5xl font-light tracking-[-0.03em] leading-[1.06] text-[#080808] dark:text-[#F4F6FB]">
                {lang === 'fr' ? 'PRENEZ DU TEMPS POUR VOUS.' : 'MAKE TIME FOR YOURSELF.'}
              </h2>
            </AnimatedText>
          </div>
          <div className="md:col-span-5 md:text-right">
            <p className="text-xs sm:text-sm leading-relaxed text-[#5E626E] dark:text-[#94A3B8] max-w-md md:ml-auto">
              {SCHEDULE_CONFIRMED
                ? lang === 'fr'
                  ? 'Sélectionnez un jour et une discipline pour consulter les créneaux hebdomadaires confirmés.'
                  : 'Select a day and discipline to view confirmed weekly studio sessions.'
                : lang === 'fr'
                  ? 'Découvrez les disciplines encadrées au studio FIT IN. Les créneaux horaires exacts de la semaine sont communiqués par la réception.'
                  : 'Explore our coached studio disciplines. Exact weekly session timetables are confirmed directly by FIT IN reception.'}
            </p>
          </div>
        </div>

        {SCHEDULE_CONFIRMED && (
          <div
            role="tablist"
            aria-label={lang === 'fr' ? 'Jours de la semaine' : 'Days of the week'}
            className="sched-anim mt-10 grid grid-cols-4 sm:grid-cols-7 gap-2.5"
          >
            {SCHEDULE_DAYS.map((day) => {
              const active = day.key === selectedDay;
              return (
                <button
                  key={day.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectDay(day.key)}
                  className={`relative overflow-hidden rounded-full py-2.5 px-4 text-xs font-medium transition-colors duration-200 cursor-pointer ${
                    active
                      ? 'text-white'
                      : 'bg-white dark:bg-[#141B2D] text-[#080808] dark:text-[#E2E8F0] hover:bg-white/80 dark:hover:bg-[#1C263E]'
                  }`}
                >
                  {active && (
                    <span
                      data-flip-id="sched-day-pill"
                      aria-hidden="true"
                      className="active-day-pill absolute inset-0 rounded-full bg-[#080808] dark:bg-[#2463BF]"
                    />
                  )}
                  <span className="relative z-10">{day.label[lang]}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Compact Discipline Filter */}
        <div className="sched-anim mt-8 flex flex-wrap items-center gap-2">
          {DISCIPLINE_FILTERS.map((disc) => {
            const active = selectedDiscipline === disc;
            const label = disc === 'Tous' && lang === 'en' ? 'All' : disc;
            return (
              <button
                key={disc}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedDiscipline(disc)}
                className={`rounded-full px-3.5 py-1.5 text-[11px] font-medium transition-all duration-200 cursor-pointer ${
                  active
                    ? 'bg-[#2463BF] text-white'
                    : 'bg-white/75 dark:bg-[#141B2D] text-[#5E626E] dark:text-[#94A3B8] hover:text-[#080808] dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Schedule Container */}
        <div
          ref={rowsWrapRef}
          className="sched-anim mt-6 rounded-[24px] bg-white dark:bg-[#101625] border border-[#080808]/5 dark:border-white/10 overflow-hidden"
        >
          {!SCHEDULE_CONFIRMED ? (
            <>
              <div className="border-b border-[#080808]/8 dark:border-white/10 bg-[#081B48]/[0.04] dark:bg-white/[0.04] px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex items-start sm:items-center gap-2.5 text-xs text-[#363942] dark:text-[#CBD5E1]">
                  <CalendarClock className="h-4 w-4 shrink-0 text-[#2463BF] dark:text-[#7BB0FF] mt-0.5 sm:mt-0" aria-hidden="true" />
                  <span>
                    {lang === 'fr'
                      ? 'Grille horaire officielle en cours de publication — contactez la réception FIT IN pour recevoir les horaires confirmés de la semaine.'
                      : 'Official weekly timetable pending publication — contact FIT IN reception for confirmed session times.'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onBookClass(
                      lang === 'fr' ? 'Demande du planning hebdomadaire' : 'Weekly timetable inquiry',
                    )
                  }
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-[#081B48] dark:bg-[#2463BF] px-4 py-2 text-[11px] font-medium text-white hover:bg-[#2463BF] dark:hover:bg-[#3A7AE0] transition-colors cursor-pointer self-start sm:self-auto"
                >
                  <span>{lang === 'fr' ? 'Contacter la réception' : 'Contact Reception'}</span>
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>

              <div className="grid gap-px bg-[#080808]/8 dark:bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
                {visibleDisciplines.map((disc) => (
                  <div
                    key={disc.id}
                    className="sched-row-item bg-white dark:bg-[#101625] p-6 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[#2463BF] dark:text-[#7BB0FF]">
                        {disc.focus[lang]}
                      </p>
                      <h3 className="mt-1.5 text-lg font-medium text-[#080808] dark:text-[#F4F6FB]">
                        {disc.name}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#5E626E] dark:text-[#94A3B8]">
                        {disc.summary[lang]}
                      </p>
                    </div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[#8A8D98] dark:text-[#7F8BA3]">
                      {lang === 'fr' ? 'Horaires confirmés à l’accueil' : 'Times confirmed at desk'}
                    </p>
                  </div>
                ))}
              </div>
            </>
          ) : filteredSessions.length === 0 ? (
            <div className="sched-row-item p-8 text-center space-y-3">
              <p className="text-sm text-[#5E626E] dark:text-[#94A3B8]">
                {lang === 'fr'
                  ? `Aucune séance ${selectedDiscipline === 'Tous' ? '' : selectedDiscipline} programmée pour ce jour.`
                  : `No ${selectedDiscipline === 'Tous' ? '' : selectedDiscipline} session scheduled on this day.`}
              </p>
              <button
                type="button"
                onClick={() =>
                  onBookClass(
                    `${selectedDiscipline} (${SCHEDULE_DAYS.find((d) => d.key === selectedDay)?.label[lang]})`,
                  )
                }
                className="rounded-full bg-[#081B48] dark:bg-[#2463BF] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#2463BF] dark:hover:bg-[#3A7AE0] transition-colors cursor-pointer"
              >
                {lang === 'fr' ? 'Contacter FIT IN pour ce créneau' : 'Ask FIT IN about this slot'}
              </button>
            </div>
          ) : (
            <>
              <div className="hidden md:block divide-y divide-[#080808]/8 dark:divide-white/10">
                {filteredSessions.map((session) => {
                  const isConfirmed = session.status === 'confirmed';
                  const isCancelled = session.status === 'cancelled';
                  const isBookable =
                    isConfirmed &&
                    (session.availableSpots === undefined || session.availableSpots > 0);
                  const timeDisplay =
                    session.startTime && session.endTime
                      ? `${session.startTime} – ${session.endTime}`
                      : lang === 'fr'
                        ? 'À confirmer'
                        : 'TBD';

                  return (
                    <div
                      key={session.id}
                      className="sched-row-item grid grid-cols-12 items-center px-7 py-5 transition-colors hover:bg-[#F2F2F4]/55 dark:hover:bg-white/[0.03]"
                    >
                      <span className="col-span-3 font-mono text-xs text-[#5E626E] dark:text-[#94A3B8] tabular-nums">
                        {timeDisplay}
                      </span>
                      <div className="col-span-4">
                        <p className="text-sm font-medium text-[#080808] dark:text-[#F4F6FB]">
                          {session.title[lang]}
                        </p>
                        {session.exceptionNote && (
                          <p className="mt-0.5 text-xs text-amber-700 dark:text-amber-300">
                            {session.exceptionNote[lang]}
                          </p>
                        )}
                      </div>
                      <span className="col-span-3 text-xs text-[#5E626E] dark:text-[#94A3B8]">
                        {session.coach?.[lang] || (lang === 'fr' ? 'Équipe FIT IN' : 'FIT IN Team')}
                      </span>
                      <div className="col-span-2 text-right">
                        {isBookable ? (
                          <button
                            type="button"
                            onClick={() => onBookClass(`${session.title[lang]} (${timeDisplay})`)}
                            className="rounded-full border border-[#080808]/15 dark:border-white/20 px-4 py-1.5 text-xs font-medium text-[#080808] dark:text-[#F4F6FB] hover:bg-[#080808] dark:hover:bg-white hover:text-white dark:hover:text-[#081B48] transition-colors cursor-pointer"
                          >
                            {lang === 'fr' ? 'Réserver' : 'Book'}
                          </button>
                        ) : (
                          <span className="font-mono text-[11px] uppercase text-[#8A8D98] dark:text-[#7F8BA3]">
                            {isCancelled
                              ? lang === 'fr'
                                ? 'Annulé'
                                : 'Cancelled'
                              : lang === 'fr'
                                ? 'Indisponible'
                                : 'Unavailable'}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="md:hidden divide-y divide-[#080808]/8 dark:divide-white/10">
                {filteredSessions.map((session) => {
                  const isBookable =
                    session.status === 'confirmed' &&
                    (session.availableSpots === undefined || session.availableSpots > 0);
                  const timeDisplay =
                    session.startTime && session.endTime
                      ? `${session.startTime} – ${session.endTime}`
                      : lang === 'fr'
                        ? 'À confirmer'
                        : 'TBD';

                  return (
                    <div key={`${session.id}-mob`} className="sched-row-item p-5 flex items-center justify-between gap-4">
                      <div>
                        <p className="font-mono text-[11px] text-[#2463BF] dark:text-[#7BB0FF] tabular-nums">
                          {timeDisplay}
                        </p>
                        <p className="mt-1 text-sm font-medium text-[#080808] dark:text-[#F4F6FB]">
                          {session.title[lang]}
                        </p>
                        <p className="mt-0.5 text-xs text-[#5E626E] dark:text-[#94A3B8]">
                          {session.coach?.[lang] || (lang === 'fr' ? 'Équipe FIT IN' : 'FIT IN Team')}
                        </p>
                      </div>
                      {isBookable && (
                        <button
                          type="button"
                          onClick={() => onBookClass(`${session.title[lang]} (${timeDisplay})`)}
                          className="shrink-0 rounded-full border border-[#080808]/15 dark:border-white/20 px-4 py-2 text-xs font-medium text-[#080808] dark:text-[#F4F6FB] hover:bg-[#080808] dark:hover:bg-white hover:text-white dark:hover:text-[#081B48] transition-colors cursor-pointer"
                        >
                          {lang === 'fr' ? 'Réserver' : 'Book'}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
};

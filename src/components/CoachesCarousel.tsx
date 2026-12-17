import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { EASE } from '../animations/easings';
import { animateModalIn } from '../animations/transitions';
import { CoachProfile, getPublishedCoaches } from '../data/coaches';
import { trapDialogFocus } from '../lib/a11y';
import { Lang } from '../types';
import { AnimatedText } from './animations/AnimatedText';
import { useMotionContext } from './animations/MotionProvider';

interface CoachesCarouselProps {
  lang: Lang;
  onBookCoaching?: (label: string) => void;
}

export const CoachesCarousel: React.FC<CoachesCarouselProps> = ({ lang, onBookCoaching }) => {
  const publishedCoaches = getPublishedCoaches();
  const [activeIndex, setActiveIndex] = useState(0);
  const [modalCoach, setModalCoach] = useState<CoachProfile | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const modalBackdropRef = useRef<HTMLDivElement>(null);
  const modalPanelRef = useRef<HTMLDivElement>(null);
  const modalCloseBtnRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const touchStartX = useRef<number | null>(null);
  const { reducedMotion, lockScroll } = useMotionContext();
  const total = publishedCoaches.length;

  const goNext = () => {
    if (total > 0) setActiveIndex((prev) => (prev + 1) % total);
  };
  const goPrev = () => {
    if (total > 0) setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  useEffect(() => {
    if (total === 0) return;
    const duration = reducedMotion ? 0 : 0.6;

    publishedCoaches.forEach((_, idx) => {
      const el = cardRefs.current[idx];
      if (!el) return;

      let offset = idx - activeIndex;
      if (offset > total / 2) offset -= total;
      if (offset < -total / 2) offset += total;

      const isFront = offset === 0;
      const xShift = offset * 48;
      const yShift = Math.abs(offset) * 14;
      const rot = offset * 7;
      const sc = isFront ? 1 : 0.91;
      const op = isFront ? 1 : 0.72;
      const zIdx = isFront ? 30 : 20 - Math.abs(offset);

      gsap.to(el, {
        x: xShift,
        y: yShift,
        rotation: rot,
        scale: sc,
        opacity: op,
        zIndex: zIdx,
        duration,
        ease: EASE.outCrisp,
      });
    });
  }, [activeIndex, publishedCoaches, reducedMotion, total]);

  useEffect(() => {
    if (!modalCoach) return;

    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    lockScroll(true);
    animateModalIn(modalBackdropRef.current, modalPanelRef.current);
    requestAnimationFrame(() => modalCloseBtnRef.current?.focus());

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setModalCoach(null);
        return;
      }
      trapDialogFocus(modalPanelRef.current, e);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      lockScroll(false);
      lastFocusedRef.current?.focus?.();
    };
  }, [modalCoach, lockScroll]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    if (delta > 40) goPrev();
    if (delta < -40) goNext();
    touchStartX.current = null;
  };

  const coachingPillars =
    lang === 'fr'
      ? [
          {
            num: '01',
            title: 'Force & Conditionnement',
            desc: 'Accompagnement sur le plateau musculation du 1er étage, posture sous charge et progression adaptée à votre niveau.',
          },
          {
            num: '02',
            title: 'Cours Collectifs Encadrés',
            desc: 'Encadrement dynamique en studio : Spinning, Boxe, HIIT, CrossFit, Zumba et Pilates.',
          },
          {
            num: '03',
            title: 'Mobilité & Récupération',
            desc: 'Équilibre entre intensité sportive, prévention articulaire et transition vers les espaces Sauna & Hammam.',
          },
        ]
      : [
          {
            num: '01',
            title: 'Strength & Conditioning',
            desc: 'Guided floor support on the 1st-floor gym, technique under load and structured progression for every level.',
          },
          {
            num: '02',
            title: 'Coached Group Studio',
            desc: 'Instructor-led classes across Spinning, Boxing, HIIT, CrossFit, Zumba and Pilates.',
          },
          {
            num: '03',
            title: 'Mobility & Recovery',
            desc: 'Balancing training output with joint longevity and seamless transitions to Sauna & Hammam recovery.',
          },
        ];

  return (
    <section
      id="coaches"
      className="relative overflow-hidden bg-[#F2F2F4] dark:bg-[#0D1322] text-[#080808] dark:text-[#F4F6FB] py-20 sm:py-28 px-5 sm:px-8 transition-colors duration-300"
    >
      <div className="mx-auto max-w-[1320px] relative flex flex-col items-center justify-center">
        <p className="font-mono text-[11px] uppercase tracking-wider text-[#2463BF] dark:text-[#7BB0FF] mb-3">
          {lang === 'fr' ? 'ACCOMPAGNEMENT SPORTIF' : 'COACHING & GUIDANCE'}
        </p>

        <AnimatedText mode="mask">
          <h2
            className="text-center font-light tracking-[-0.04em] leading-[0.95] text-[#080808] dark:text-[#F4F6FB] select-none pointer-events-none"
            style={{ fontSize: 'clamp(2.4rem, 6.8vw, 6rem)' }}
          >
            {lang === 'fr' ? (
              <>
                UNE EXPERTISE
                <span className="block">QUI VOUS FAIT AVANCER.</span>
              </>
            ) : (
              <>
                EXPERTISE
                <span className="block">THAT MOVES YOU.</span>
              </>
            )}
          </h2>
        </AnimatedText>

        {total > 0 ? (
          <>
            <div
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="relative -mt-10 sm:-mt-20 h-[410px] sm:h-[460px] w-full max-w-[330px] sm:max-w-[360px] flex items-center justify-center"
            >
              {publishedCoaches.map((coach, idx) => {
                const isFront = idx === activeIndex;
                return (
                  <div
                    key={coach.id}
                    ref={(el) => {
                      cardRefs.current[idx] = el;
                    }}
                    onClick={() => {
                      if (isFront) {
                        setModalCoach(coach);
                      } else {
                        setActiveIndex(idx);
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        if (isFront) setModalCoach(coach);
                        else setActiveIndex(idx);
                      }
                    }}
                    aria-label={`${coach.displayName[lang]} — ${coach.specialty[lang]}`}
                    className="group absolute inset-0 cursor-pointer overflow-hidden rounded-[26px] bg-[#080808] shadow-[0_24px_60px_rgba(8,8,8,0.22)] border border-black/10 select-none"
                  >
                    {coach.image && (
                      <img
                        src={coach.image}
                        alt={coach.displayName[lang]}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                      />
                    )}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                      <p className="text-base font-medium leading-tight">
                        {coach.displayName[lang]}
                      </p>
                      <p className="mt-1 text-xs text-white/75">{coach.specialty[lang]}</p>
                      {isFront && (
                        <p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-[#7BB0FF]">
                          {lang === 'fr' ? 'Cliquer pour voir le détail →' : 'Click for profile details →'}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-10 flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={goPrev}
                aria-label={lang === 'fr' ? 'Coach précédent' : 'Previous coach'}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#080808]/15 dark:border-white/20 bg-white dark:bg-[#141B2D] text-[#080808] dark:text-[#F4F6FB] transition-transform duration-200 hover:scale-105 active:scale-95 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label={lang === 'fr' ? 'Coach suivant' : 'Next coach'}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-[#080808] dark:bg-white text-white dark:text-[#081B48] transition-transform duration-200 hover:scale-105 active:scale-95 cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </>
        ) : (
          <div className="mt-12 w-full space-y-8">
            <div className="grid gap-6 md:grid-cols-3">
              {coachingPillars.map((pillar) => (
                <div
                  key={pillar.num}
                  className="rounded-[26px] bg-white dark:bg-[#101625] border border-[#080808]/8 dark:border-white/10 p-7 sm:p-8 flex flex-col justify-between gap-4"
                >
                  <div>
                    <span className="font-mono text-xs text-[#2463BF] dark:text-[#7BB0FF]">
                      {pillar.num}
                    </span>
                    <h3 className="mt-3 text-xl font-normal tracking-tight text-[#080808] dark:text-[#F4F6FB]">
                      {pillar.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#5E626E] dark:text-[#94A3B8]">
                      {pillar.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl bg-white/80 dark:bg-[#101625]/90 border border-[#080808]/8 dark:border-white/10 px-6 py-5">
              <p className="text-xs sm:text-sm text-[#5E626E] dark:text-[#94A3B8] text-center sm:text-left">
                {lang === 'fr'
                  ? 'Nos équipes de coaching vous orientent directement au club selon vos objectifs sportifs et votre disponibilité.'
                  : 'Our on-floor coaching team guides you directly at the club based on your goals and schedule.'}
              </p>
              {onBookCoaching && (
                <button
                  type="button"
                  onClick={() =>
                    onBookCoaching(
                      lang === 'fr'
                        ? 'Demande de séance d’accompagnement sportif'
                        : 'Coaching orientation session inquiry',
                    )
                  }
                  className="shrink-0 inline-flex items-center gap-2 rounded-full bg-[#081B48] dark:bg-[#2463BF] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#2463BF] dark:hover:bg-[#3A7AE0] transition-colors cursor-pointer"
                >
                  <span>
                    {lang === 'fr' ? 'Demander un accompagnement' : 'Request Coaching Info'}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {modalCoach && (
        <div
          ref={modalBackdropRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="coach-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#080808]/75 p-4 backdrop-blur-sm"
        >
          <button
            type="button"
            tabIndex={-1}
            aria-label={lang === 'fr' ? 'Fermer la fenêtre' : 'Close dialog'}
            onClick={() => setModalCoach(null)}
            className="absolute inset-0 h-full w-full cursor-default"
          />
          <div
            ref={modalPanelRef}
            className="relative z-10 w-full max-w-lg overflow-hidden rounded-[28px] bg-white dark:bg-[#101625] text-[#080808] dark:text-[#F4F6FB] border border-transparent dark:border-white/10 shadow-2xl"
          >
            <div className="relative h-64 bg-[#081B48]">
              {modalCoach.image && (
                <img
                  src={modalCoach.image}
                  alt={modalCoach.displayName[lang]}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-top"
                />
              )}
              <button
                ref={modalCloseBtnRef}
                type="button"
                onClick={() => setModalCoach(null)}
                aria-label={lang === 'fr' ? 'Fermer' : 'Close'}
                className="absolute top-4 right-4 rounded-full bg-white/90 p-2 text-[#080808] hover:bg-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2463BF]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-6 sm:p-7 space-y-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#2463BF] dark:text-[#7BB0FF]">
                  {modalCoach.specialty[lang]}
                </p>
                <h3 id="coach-modal-title" className="mt-1 text-2xl font-normal">
                  {modalCoach.displayName[lang]}
                </h3>
              </div>
              <p className="text-sm leading-relaxed text-[#363942] dark:text-[#CBD5E1]">{modalCoach.bio[lang]}</p>
              {modalCoach.certifications[lang].length > 0 && (
                <ul className="rounded-xl bg-[#F2F2F4] dark:bg-[#182035] px-3.5 py-2.5 text-xs text-[#5E626E] dark:text-[#94A3B8] space-y-1">
                  {modalCoach.certifications[lang].map((cert) => (
                    <li key={cert}>• {cert}</li>
                  ))}
                </ul>
              )}
              {onBookCoaching && (
                <button
                  type="button"
                  onClick={() => {
                    const label = modalCoach.displayName[lang];
                    setModalCoach(null);
                    onBookCoaching(label);
                  }}
                  className="w-full rounded-full bg-[#081B48] dark:bg-[#2463BF] py-3 text-xs font-medium text-white hover:bg-[#2463BF] dark:hover:bg-[#3A7AE0] transition-colors cursor-pointer"
                >
                  {lang === 'fr' ? 'Demander une séance d’essai' : 'Request a Trial Session'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

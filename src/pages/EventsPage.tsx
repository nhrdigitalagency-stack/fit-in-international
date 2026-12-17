import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Calendar, Check, MapPin, MessageCircle, Share2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SCROLL_DEFAULTS } from '../animations/config';
import { EASE } from '../animations/easings';
import { animateModalIn } from '../animations/transitions';
import { MEDIA_ASSETS } from '../config/media';
import { localizePath } from '../config/routes';
import {
  CLUB_EVENTS,
  ClubEvent,
  ComputedEventState,
  computeEventTemporalState,
} from '../data/events';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { trapDialogFocus } from '../lib/a11y';
import { trackEvent } from '../lib/analytics';
import { BookingContext, Lang } from '../types';
import { SEOHead } from '../components/shared/SEOHead';
import { PageHero } from '../components/animations/PageHero';
import { AnimatedText } from '../components/animations/AnimatedText';
import { MagneticButton } from '../components/animations/MagneticButton';
import { useMotionContext } from '../components/animations/MotionProvider';

gsap.registerPlugin(ScrollTrigger, Flip);

interface EventsPageProps {
  lang: Lang;
  onOpenBooking: (ctx: BookingContext) => void;
}

type FilterBucket = 'all' | 'upcoming' | 'past';

export const EventsPage: React.FC<EventsPageProps> = ({ lang, onOpenBooking }) => {
  const [statusFilter, setStatusFilter] = useState<FilterBucket>('all');
  const [selectedEvent, setSelectedEvent] = useState<{
    event: ClubEvent;
    temporal: ComputedEventState;
  } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const listWrapRef = useRef<HTMLDivElement>(null);
  const filterBarRef = useRef<HTMLDivElement>(null);
  const pillFlipState = useRef<Flip.FlipState | null>(null);
  const modalBackdropRef = useRef<HTMLDivElement>(null);
  const modalPanelRef = useRef<HTMLDivElement>(null);
  const modalCloseBtnRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const hasInteractedFilterRef = useRef(false);
  const { reducedMotion, lockScroll } = useMotionContext();

  const eventsWithState = CLUB_EVENTS.map((event) => ({
    event,
    temporal: computeEventTemporalState(event),
  }));

  useScrollAnimation(pageRef, () => {
    gsap.fromTo(
      '.evt-featured-shell',
      { clipPath: 'inset(4% 0% 4% 0%)', opacity: 0.7 },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        opacity: 1,
        duration: 0.85,
        ease: EASE.outCrisp,
        clearProps: 'clipPath',
        scrollTrigger: {
          trigger: '.evt-featured-shell',
          start: SCROLL_DEFAULTS.start,
          once: true,
        },
      },
    );

    gsap.fromTo(
      '.evt-card-anim',
      { y: 26, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        stagger: 0.1,
        duration: 0.68,
        ease: EASE.out,
        clearProps: 'transform',
        scrollTrigger: {
          trigger: '.evt-list-container',
          start: SCROLL_DEFAULTS.start,
          once: true,
        },
      },
    );

    gsap.fromTo(
      '.evt-day-num',
      { yPercent: 80, opacity: 0 },
      {
        yPercent: 0,
        opacity: 1,
        stagger: 0.1,
        duration: 0.78,
        ease: EASE.outCrisp,
        clearProps: 'transform',
        scrollTrigger: {
          trigger: '.evt-list-container',
          start: SCROLL_DEFAULTS.start,
          once: true,
        },
      },
    );
  });

  useLayoutEffect(() => {
    if (reducedMotion || !pillFlipState.current) {
      pillFlipState.current = null;
      return;
    }
    Flip.from(pillFlipState.current, {
      duration: 0.34,
      ease: EASE.expo,
    });
    pillFlipState.current = null;
  }, [statusFilter, reducedMotion]);

  useEffect(() => {
    if (!hasInteractedFilterRef.current) {
      hasInteractedFilterRef.current = true;
      return;
    }
    if (reducedMotion || !listWrapRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.evt-card-anim',
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.06,
          duration: 0.38,
          ease: EASE.out,
          clearProps: 'transform',
        },
      );
    }, listWrapRef);

    return () => ctx.revert();
  }, [statusFilter, reducedMotion]);

  useEffect(() => {
    if (!selectedEvent) return;

    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    lockScroll(true);
    animateModalIn(modalBackdropRef.current, modalPanelRef.current);
    requestAnimationFrame(() => modalCloseBtnRef.current?.focus());

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedEvent(null);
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
  }, [selectedEvent, lockScroll]);

  const handleFilterChange = (nextStatus: FilterBucket) => {
    if (nextStatus === statusFilter) return;
    if (!reducedMotion && filterBarRef.current) {
      const pill = filterBarRef.current.querySelector('.active-evt-pill');
      if (pill) pillFlipState.current = Flip.getState(pill);
    }
    setStatusFilter(nextStatus);
  };

  const featuredEntry =
    eventsWithState.find(
      (item) => item.event.featured && (item.temporal.status === 'upcoming' || item.temporal.status === 'ongoing'),
    ) || eventsWithState.find((item) => item.event.featured);

  const filteredEvents = eventsWithState.filter(({ temporal }) => {
    if (statusFilter === 'all') return true;
    if (statusFilter === 'upcoming') {
      return temporal.status === 'upcoming' || temporal.status === 'ongoing' || temporal.status === 'tbd';
    }
    return temporal.status === 'past' || temporal.status === 'cancelled';
  });

  const statusBadge = (temporal: ComputedEventState) => {
    if (temporal.status === 'cancelled') {
      return lang === 'fr' ? 'Annulé · Inscriptions closes' : 'Cancelled · Closed';
    }
    if (temporal.status === 'past') {
      return lang === 'fr' ? 'Événement terminé · Inscriptions closes' : 'Past event · Registration closed';
    }
    if (temporal.status === 'ongoing') {
      return lang === 'fr' ? 'En cours' : 'Ongoing';
    }
    if (temporal.status === 'tbd') {
      return lang === 'fr' ? 'Date à confirmer' : 'Date TBD';
    }
    if (temporal.registrationStatus === 'open') {
      return lang === 'fr' ? 'À venir · Inscriptions ouvertes' : 'Upcoming · Registration open';
    }
    if (temporal.registrationStatus === 'closed') {
      return lang === 'fr' ? 'À venir · Inscriptions fermées' : 'Upcoming · Registration closed';
    }
    return lang === 'fr' ? 'À venir · Sur information' : 'Upcoming · Inquiries open';
  };

  const handleShare = async (ev: ClubEvent) => {
    const shareUrl = `${window.location.origin}${localizePath('/evenements', lang)}`;
    try {
      await navigator.clipboard.writeText(`${ev.title} (${ev.dateDisplay[lang]}) — ${shareUrl}`);
      setCopiedId(ev.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const galleryRoute = localizePath('/galerie', lang);

  return (
    <div ref={pageRef} className="bg-[#FFFFFF] dark:bg-[#060911] text-[#080808] dark:text-[#F4F6FB] transition-colors duration-300">
      <SEOHead routeKey="events" path={localizePath('/evenements', lang)} lang={lang} />

      <PageHero
        kicker={lang === 'fr' ? 'ÉVÉNEMENTS & COMMUNAUTÉ' : 'EVENTS & COMMUNITY'}
        titleLine1={lang === 'fr' ? 'BIEN PLUS' : 'MORE THAN'}
        titleLine2={lang === 'fr' ? 'QU’UN MOMENT.' : 'A MOMENT.'}
        subtitle={
          lang === 'fr'
            ? 'Rencontres communautaires, campagnes de sensibilisation santé et journées thématiques organisées au sein de FIT IN International à Yaoundé.'
            : 'Community gatherings, health awareness campaigns and themed club days hosted at FIT IN International in Yaoundé.'
        }
        image={MEDIA_ASSETS.events.blueMotion}
        imageAlt=""
      />

      <section className="py-14 sm:py-20 px-5 sm:px-8">
        <div className="mx-auto max-w-[1320px] space-y-16">
          {/* Featured Event / Recent Retrospective */}
          {featuredEntry && (
            <div className="evt-featured-shell secondary-media-card overflow-hidden rounded-[28px] bg-[#081B48] text-white grid lg:grid-cols-12">
              <div className="lg:col-span-6 relative min-h-[280px] overflow-hidden">
                {featuredEntry.event.image ? (
                  <img
                    src={featuredEntry.event.image}
                    alt={featuredEntry.event.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="h-full w-full bg-[#133A88]" />
                )}
              </div>
              <div className="lg:col-span-6 p-7 sm:p-11 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono uppercase tracking-wider text-[#7BB0FF]">
                    <span>
                      {featuredEntry.temporal.status === 'past'
                        ? lang === 'fr'
                          ? 'ÉDITION PASSÉE'
                          : 'PAST EDITION'
                        : lang === 'fr'
                          ? 'À LA UNE'
                          : 'FEATURED'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{featuredEntry.event.dateDisplay[lang]}</span>
                  </div>
                  <AnimatedText mode="scroll-color" className="scroll-color-on-navy">
                    <h2 className="text-3xl sm:text-4xl font-light tracking-tight">
                      {featuredEntry.event.title}
                    </h2>
                  </AnimatedText>
                  <p className="text-sm leading-relaxed text-white/80">
                    {featuredEntry.event.fullDesc[lang]}
                  </p>
                  <p className="text-xs text-white/70 flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{featuredEntry.event.location[lang]}</span>
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <MagneticButton strength={5}>
                    <button
                      type="button"
                      onClick={() => setSelectedEvent(featuredEntry)}
                      className="rounded-full bg-white px-6 py-3 text-xs font-semibold text-[#081B48] hover:bg-white/90 transition-colors cursor-pointer"
                    >
                      {lang === 'fr' ? 'Consulter le récapitulatif' : 'View Summary'}
                    </button>
                  </MagneticButton>
                  {featuredEntry.temporal.canRegister ? (
                    <button
                      type="button"
                      onClick={() =>
                        onOpenBooking({
                          type: 'evenement',
                          eventTitle: featuredEntry.event.title,
                        })
                      }
                      className="rounded-full border border-white/30 px-6 py-3 text-xs font-medium text-white hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      {lang === 'fr' ? 'S’inscrire' : 'Register'}
                    </button>
                  ) : (
                    <Link
                      to={galleryRoute}
                      className="rounded-full border border-white/30 px-6 py-3 text-xs font-medium text-white hover:bg-white/10 transition-colors"
                    >
                      {lang === 'fr' ? 'Voir en galerie' : 'View in Gallery'}
                    </Link>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Filterable Events List */}
          <div className="evt-list-container">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-[#080808]/10 dark:border-white/12">
              <AnimatedText mode="scroll-color">
                <h2 className="text-2xl sm:text-3xl font-light tracking-tight text-[#080808] dark:text-[#F4F6FB]">
                  {lang === 'fr' ? 'Agenda & Rétrospective' : 'Calendar & Past Editions'}
                </h2>
              </AnimatedText>
              <div ref={filterBarRef} className="flex flex-wrap gap-2">
                {(['all', 'upcoming', 'past'] as const).map((st) => {
                  const active = statusFilter === st;
                  const label =
                    st === 'all'
                      ? lang === 'fr'
                        ? 'Tous'
                        : 'All'
                      : st === 'upcoming'
                        ? lang === 'fr'
                          ? 'À venir'
                          : 'Upcoming'
                        : lang === 'fr'
                          ? 'Passés'
                          : 'Past';
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => handleFilterChange(st)}
                      aria-pressed={active}
                      className={`relative overflow-hidden rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'text-white'
                          : 'bg-[#F2F2F4] dark:bg-[#141B2D] text-[#5E626E] dark:text-[#94A3B8] hover:text-[#080808] dark:hover:text-white'
                      }`}
                    >
                      {active && (
                        <span
                          data-flip-id="evt-filter-pill"
                          aria-hidden="true"
                          className="active-evt-pill absolute inset-0 rounded-full bg-[#080808] dark:bg-[#2463BF]"
                        />
                      )}
                      <span className="relative z-10">{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div ref={listWrapRef}>
              {filteredEvents.length === 0 ? (
                <div className="evt-card-anim mt-10 rounded-[24px] bg-[#F2F2F4] dark:bg-[#101625] border border-transparent dark:border-white/10 p-10 text-center space-y-4">
                  <Calendar className="mx-auto h-7 w-7 text-[#2463BF] dark:text-[#7BB0FF]" aria-hidden="true" />
                  <p className="text-sm text-[#5E626E] dark:text-[#94A3B8]">
                    {statusFilter === 'upcoming'
                      ? lang === 'fr'
                        ? 'Aucun nouvel événement à venir n’est encore annoncé. Les éditions précédentes sont consultables dans l’onglet « Passés ».'
                        : 'No new upcoming events have been announced yet. Previous editions are available under "Past".'
                      : lang === 'fr'
                        ? 'Aucun événement disponible dans ce filtre.'
                        : 'No events available in this filter.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenBooking({ type: 'visite', presetLabel: lang === 'fr' ? 'Information prochains événements' : 'Upcoming events inquiry' })}
                    className="inline-flex rounded-full bg-[#081B48] dark:bg-[#2463BF] px-5 py-2.5 text-xs font-medium text-white cursor-pointer"
                  >
                    {lang === 'fr' ? 'Être informé des prochaines éditions' : 'Inquire about upcoming editions'}
                  </button>
                </div>
              ) : (
                <div className="mt-8 space-y-6">
                  {filteredEvents.map(({ event: ev, temporal }) => (
                    <article
                      key={ev.id}
                      className="evt-card-anim secondary-media-card grid gap-6 rounded-[26px] bg-[#F2F2F4] dark:bg-[#101625] border border-transparent dark:border-white/10 p-6 sm:p-8 lg:grid-cols-12 lg:items-center transition-colors hover:bg-[#EAEAEF] dark:hover:bg-[#161E31]"
                    >
                      <div className="lg:col-span-2 overflow-hidden">
                        <span className="font-mono text-[11px] uppercase tracking-wider text-[#2463BF] dark:text-[#7BB0FF]">
                          {ev.monthYear[lang]}
                        </span>
                        <p className="evt-day-num mt-1 text-5xl sm:text-6xl font-light tracking-tight text-[#081B48] dark:text-[#7BB0FF] tabular-nums">
                          {ev.dayMonumental}
                        </p>
                      </div>

                      <div className="lg:col-span-4 overflow-hidden rounded-2xl">
                        {ev.image ? (
                          <img
                            src={ev.image}
                            alt={ev.title}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className="h-52 w-full rounded-2xl object-cover"
                          />
                        ) : (
                          <div className="h-52 w-full rounded-2xl bg-[#081B48] p-6 flex flex-col justify-between text-white">
                            <span className="font-mono text-[10px] uppercase tracking-wider text-[#7BB0FF]">
                              {ev.dateDisplay[lang]}
                            </span>
                            <p className="text-xl font-light">{ev.title}</p>
                          </div>
                        )}
                      </div>

                      <div className="lg:col-span-6 space-y-3">
                        <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono uppercase tracking-wider">
                          <span className="text-[#2463BF] dark:text-[#7BB0FF]">{ev.category[lang]}</span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#5E626E] dark:text-[#94A3B8]">{statusBadge(temporal)}</span>
                        </div>
                        <h3 className="text-2xl font-normal text-[#080808] dark:text-[#F4F6FB]">{ev.title}</h3>
                        <p className="text-sm leading-relaxed text-[#5E626E] dark:text-[#94A3B8]">
                          {ev.shortDesc[lang]}
                        </p>

                        <div className="flex flex-wrap items-center gap-3 pt-2">
                          <button
                            type="button"
                            onClick={() => setSelectedEvent({ event: ev, temporal })}
                            className="rounded-full bg-[#080808] dark:bg-[#2463BF] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#081B48] dark:hover:bg-[#3A7AE0] transition-colors cursor-pointer"
                          >
                            {lang === 'fr' ? 'Voir les détails' : 'View Details'}
                          </button>
                          {temporal.canRegister ? (
                            <button
                              type="button"
                              onClick={() =>
                                onOpenBooking({ type: 'evenement', eventTitle: ev.title })
                              }
                              className="rounded-full border border-[#080808]/15 dark:border-white/20 bg-white dark:bg-[#141B2D] px-5 py-2.5 text-xs font-medium text-[#080808] dark:text-[#F4F6FB] hover:bg-[#080808]/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                            >
                              {lang === 'fr' ? 'S’inscrire' : 'Register'}
                            </button>
                          ) : (
                            <span className="rounded-full border border-[#080808]/10 dark:border-white/10 px-4 py-2 text-[11px] font-mono uppercase text-[#8A8D98] dark:text-[#7F8BA3]">
                              {lang === 'fr' ? 'Inscriptions closes' : 'Registration closed'}
                            </span>
                          )}
                          {ev.hasGalleryPhotos && (
                            <Link
                              to={galleryRoute}
                              className="text-xs font-medium text-[#2463BF] dark:text-[#7BB0FF] hover:underline ml-1"
                            >
                              {lang === 'fr' ? 'Photos en galerie →' : 'Gallery photos →'}
                            </Link>
                          )}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {selectedEvent && (
        <div
          ref={modalBackdropRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="event-detail-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#080808]/75 p-4 backdrop-blur-sm"
        >
          <button
            type="button"
            tabIndex={-1}
            aria-label={lang === 'fr' ? 'Fermer la fenêtre' : 'Close dialog'}
            onClick={() => setSelectedEvent(null)}
            className="absolute inset-0 h-full w-full cursor-default"
          />
          <div
            ref={modalPanelRef}
            className="relative z-10 max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-[28px] bg-white dark:bg-[#101625] p-6 sm:p-8 text-[#080808] dark:text-[#F4F6FB] border border-transparent dark:border-white/10 shadow-2xl space-y-6"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#080808]/10 dark:border-white/10 pb-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#2463BF] dark:text-[#7BB0FF]">
                  {selectedEvent.event.dateDisplay[lang]} · {statusBadge(selectedEvent.temporal)}
                </p>
                <h2 id="event-detail-title" className="mt-1 text-3xl font-light">
                  {selectedEvent.event.title}
                </h2>
              </div>
              <button
                ref={modalCloseBtnRef}
                type="button"
                onClick={() => setSelectedEvent(null)}
                aria-label={lang === 'fr' ? 'Fermer' : 'Close'}
                className="rounded-full border border-[#080808]/15 dark:border-white/20 p-2.5 cursor-pointer hover:bg-[#F2F2F4] dark:hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2463BF]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {selectedEvent.event.image && (
              <img
                src={selectedEvent.event.image}
                alt={selectedEvent.event.title}
                referrerPolicy="no-referrer"
                className="h-60 w-full rounded-2xl object-cover"
              />
            )}

            <p className="text-sm leading-relaxed text-[#363942] dark:text-[#CBD5E1]">
              {selectedEvent.event.fullDesc[lang]}
            </p>

            <div className="grid gap-4 sm:grid-cols-2 rounded-2xl bg-[#F2F2F4] dark:bg-[#182035] p-4 text-xs">
              <div>
                <span className="font-mono uppercase text-[10px] text-[#8A8D98] dark:text-[#7F8BA3]">
                  {lang === 'fr' ? 'STATUT & HORAIRES' : 'STATUS & TIME'}
                </span>
                <p className="mt-1 font-medium">{selectedEvent.event.timeDisplay[lang]}</p>
              </div>
              <div>
                <span className="font-mono uppercase text-[10px] text-[#8A8D98] dark:text-[#7F8BA3]">
                  {lang === 'fr' ? 'LIEU' : 'LOCATION'}
                </span>
                <p className="mt-1 font-medium">{selectedEvent.event.location[lang]}</p>
              </div>
              <div>
                <span className="font-mono uppercase text-[10px] text-[#8A8D98] dark:text-[#7F8BA3]">
                  {lang === 'fr' ? 'CONDITIONS' : 'CONDITIONS'}
                </span>
                <p className="mt-1">{selectedEvent.event.conditions[lang]}</p>
              </div>
              <div>
                <span className="font-mono uppercase text-[10px] text-[#8A8D98] dark:text-[#7F8BA3]">
                  {lang === 'fr' ? 'MODALITÉS' : 'DETAILS'}
                </span>
                <p className="mt-1">{selectedEvent.event.priceNote[lang]}</p>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium mb-2">
                {lang === 'fr' ? 'Programme' : 'Program'}
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-[#363942] dark:text-[#CBD5E1]">
                {selectedEvent.event.program[lang].map((step) => (
                  <li key={step} className="flex items-start gap-2">
                    <Check className="h-4 w-4 shrink-0 text-[#2463BF] dark:text-[#7BB0FF] mt-0.5" aria-hidden="true" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#080808]/10 dark:border-white/10">
              {selectedEvent.temporal.canRegister ? (
                <button
                  type="button"
                  onClick={() => {
                    const title = selectedEvent.event.title;
                    setSelectedEvent(null);
                    onOpenBooking({ type: 'evenement', eventTitle: title });
                  }}
                  className="rounded-full bg-[#081B48] dark:bg-[#2463BF] px-6 py-3 text-xs font-medium text-white hover:bg-[#2463BF] dark:hover:bg-[#3A7AE0] transition-colors cursor-pointer"
                >
                  {lang === 'fr' ? 'S’inscrire à cet événement' : 'Register for Event'}
                </button>
              ) : (
                <span className="rounded-full bg-[#F2F2F4] dark:bg-[#182035] px-5 py-3 text-xs font-medium text-[#5E626E] dark:text-[#94A3B8]">
                  {lang === 'fr' ? 'Inscriptions clôturées' : 'Registrations closed'}
                </span>
              )}

              <a
                href={`https://wa.me/237682986555?text=${encodeURIComponent(
                  lang === 'fr'
                    ? `Bonjour FIT IN International, je souhaite des informations sur les prochaines éditions suite à ${selectedEvent.event.title}.`
                    : `Hello FIT IN International, I would like updates on upcoming editions following ${selectedEvent.event.title}.`,
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent('click_whatsapp', {
                    action_location: 'event_modal',
                    event_title: selectedEvent.event.title,
                    language: lang,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-full border border-[#080808]/15 dark:border-white/20 px-5 py-3 text-xs font-medium hover:bg-[#F2F2F4] dark:hover:bg-white/10 transition-colors"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={() => handleShare(selectedEvent.event)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#080808]/15 dark:border-white/20 px-4 py-3 text-xs font-medium hover:bg-[#F2F2F4] dark:hover:bg-white/10 transition-colors cursor-pointer ml-auto"
              >
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {copiedId === selectedEvent.event.id
                    ? lang === 'fr'
                      ? 'Lien copié'
                      : 'Copied'
                    : lang === 'fr'
                      ? 'Partager'
                      : 'Share'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

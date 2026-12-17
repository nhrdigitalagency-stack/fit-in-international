import React, { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Briefcase, Check, HeartPulse } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SCROLL_DEFAULTS } from '../animations/config';
import { EASE } from '../animations/easings';
import { createHairlineDraw } from '../animations/scroll';
import { localizePath } from '../config/routes';
import { SERVICES_UNIVERSES } from '../data/services';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { trackEvent } from '../lib/analytics';
import { BookingContext, Lang } from '../types';
import { SEOHead } from '../components/shared/SEOHead';
import { PageHero } from '../components/animations/PageHero';
import { AnimatedText } from '../components/animations/AnimatedText';
import { EditorialImage } from '../components/animations/EditorialImage';
import { MagneticButton } from '../components/animations/MagneticButton';
import { useMotionContext } from '../components/animations/MotionProvider';

gsap.registerPlugin(ScrollTrigger, Flip);

interface ServicesPageProps {
  lang: Lang;
  onOpenBooking: (ctx: BookingContext) => void;
}

export const ServicesPage: React.FC<ServicesPageProps> = ({ lang, onOpenBooking }) => {
  const pageRef = useRef<HTMLDivElement>(null);
  const subnavRef = useRef<HTMLElement>(null);
  const [activeChapter, setActiveChapter] = useState<string>(SERVICES_UNIVERSES[0].anchor);
  const navPillFlipState = useRef<Flip.FlipState | null>(null);
  const { reducedMotion, scrollToTarget } = useMotionContext();

  const updateActiveChapter = (nextAnchor: string) => {
    setActiveChapter((prev) => {
      if (prev === nextAnchor) return prev;
      if (!reducedMotion && subnavRef.current) {
        const pill = subnavRef.current.querySelector('.active-srv-pill');
        if (pill) {
          navPillFlipState.current = Flip.getState(pill);
        }
      }
      return nextAnchor;
    });
  };

  useLayoutEffect(() => {
    if (reducedMotion || !navPillFlipState.current) {
      navPillFlipState.current = null;
      return;
    }
    const activePill = subnavRef.current?.querySelector('.active-srv-pill');
    if (activePill) {
      Flip.killFlipsOf(activePill);
    }
    Flip.from(navPillFlipState.current, {
      duration: 0.34,
      ease: EASE.expo,
    });
    navPillFlipState.current = null;
  }, [activeChapter, reducedMotion]);

  useScrollAnimation(pageRef, () => {
    SERVICES_UNIVERSES.forEach((srv) => {
      const sectionEl = document.getElementById(srv.anchor);
      if (!sectionEl) return;
      ScrollTrigger.create({
        trigger: sectionEl,
        start: 'top 42%',
        end: 'bottom 42%',
        onEnter: () => updateActiveChapter(srv.anchor),
        onEnterBack: () => updateActiveChapter(srv.anchor),
      });
    });

    const fitnessEl = document.getElementById('fitness');
    if (fitnessEl) {
      gsap.fromTo(
        fitnessEl.querySelectorAll('.srv-reveal'),
        { y: 32, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.08,
          duration: 0.65,
          ease: EASE.outCrisp,
          clearProps: 'transform',
          scrollTrigger: { trigger: fitnessEl, start: SCROLL_DEFAULTS.start, once: true },
        },
      );
    }

    const wellnessEl = document.getElementById('wellness');
    if (wellnessEl) {
      gsap.fromTo(
        wellnessEl.querySelectorAll('.srv-reveal'),
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.12,
          duration: 0.96,
          ease: EASE.outSoft,
          clearProps: 'transform',
          scrollTrigger: { trigger: wellnessEl, start: SCROLL_DEFAULTS.start, once: true },
        },
      );
    }

    const clinicEl = document.getElementById('clinique');
    if (clinicEl) {
      gsap.fromTo(
        clinicEl.querySelectorAll('.srv-reveal'),
        { x: -16, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          stagger: 0.08,
          duration: 0.62,
          ease: EASE.out,
          clearProps: 'transform',
          scrollTrigger: { trigger: clinicEl, start: SCROLL_DEFAULTS.start, once: true },
        },
      );
    }

    const coffeeEl = document.getElementById('coffee-shop');
    if (coffeeEl) {
      gsap.fromTo(
        coffeeEl.querySelectorAll('.srv-reveal'),
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.09,
          duration: 0.78,
          ease: EASE.outSoft,
          clearProps: 'transform',
          scrollTrigger: { trigger: coffeeEl, start: SCROLL_DEFAULTS.start, once: true },
        },
      );
    }

    const meetingEl = document.getElementById('salle-de-reunion');
    if (meetingEl) {
      createHairlineDraw('.meeting-hairline', meetingEl, 0.12);
      gsap.fromTo(
        meetingEl.querySelectorAll('.srv-reveal'),
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.07,
          duration: 0.65,
          ease: EASE.outCrisp,
          clearProps: 'transform',
          scrollTrigger: { trigger: meetingEl, start: SCROLL_DEFAULTS.start, once: true },
        },
      );
    }

    const chaptersWrap = pageRef.current?.querySelector('.srv-chapters-wrap');
    if (chaptersWrap) {
      gsap.fromTo(
        '.srv-chapter-progress',
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: EASE.linear,
          scrollTrigger: {
            trigger: chaptersWrap,
            start: 'top 140px',
            end: 'bottom 70%',
            scrub: 0.15,
          },
        },
      );
    }
  });

  const scrollToSection = (id: string) => {
    updateActiveChapter(id);
    if (id !== 'clinique') {
      trackEvent('view_service', {
        service_category: id,
        language: lang,
      });
    }
    const target = document.getElementById(id);
    if (target) {
      scrollToTarget(target, { offset: -124 });
    }
  };

  const fitness = SERVICES_UNIVERSES[0];
  const wellness = SERVICES_UNIVERSES[1];
  const clinic = SERVICES_UNIVERSES[2];
  const coffee = SERVICES_UNIVERSES[3];
  const meeting = SERVICES_UNIVERSES[4];

  return (
    <div ref={pageRef} className="bg-[#FFFFFF] dark:bg-[#060911] text-[#080808] dark:text-[#F4F6FB] transition-colors duration-300">
      <SEOHead routeKey="services" path={localizePath('/services', lang)} lang={lang} />

      <PageHero
        kicker={lang === 'fr' ? 'NOS SERVICES · YAOUNDÉ' : 'OUR SERVICES · YAOUNDÉ'}
        titleLine1={lang === 'fr' ? 'UN LIEU.' : 'ONE DESTINATION.'}
        titleLine2={lang === 'fr' ? 'DE MULTIPLES POSSIBILITÉS.' : 'ENDLESS POSSIBILITIES.'}
        subtitle={
          lang === 'fr'
            ? 'Cinq univers complémentaires pensés dans le moindre détail : musculation, cours collectifs, sauna & hammam, clinique de vitalité, coffee shop et salle de réunion à Yaoundé.'
            : 'Five complementary universes engineered with restraint: strength training, group classes, sauna & hammam, vitality clinic, coffee shop and boardroom in Yaoundé.'
        }
        image={fitness.image || undefined}
      />

      <nav
        ref={subnavRef}
        aria-label={lang === 'fr' ? 'Accès rapide aux services' : 'Services quick jump'}
        className="sticky top-[60px] sm:top-[66px] z-30 border-b border-[#080808]/10 dark:border-white/10 bg-white/95 dark:bg-[#0A0F1C]/95 backdrop-blur-md transition-colors duration-300"
      >
        <div className="mx-auto max-w-[1320px] flex items-center gap-2 overflow-x-auto px-5 sm:px-8 py-3">
          {SERVICES_UNIVERSES.map((srv) => {
            const isActive = activeChapter === srv.anchor;
            return (
              <button
                key={srv.id}
                type="button"
                onClick={() => scrollToSection(srv.anchor)}
                aria-current={isActive ? 'location' : undefined}
                className={`relative overflow-hidden shrink-0 whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'text-white'
                    : 'text-[#5E626E] dark:text-[#94A3B8] hover:bg-[#F2F2F4] dark:hover:bg-white/10 hover:text-[#080808] dark:hover:text-white'
                }`}
              >
                {isActive && (
                  <span
                    data-flip-id="srv-subnav-pill"
                    aria-hidden="true"
                    className="active-srv-pill absolute inset-0 rounded-full bg-[#081B48] dark:bg-[#2463BF]"
                  />
                )}
                <span className="relative z-10">
                  <span
                    className={`font-mono text-[10px] mr-1.5 ${
                      isActive ? 'text-[#7BB0FF]' : 'text-[#2463BF] dark:text-[#7BB0FF]'
                    }`}
                  >
                    {srv.num}
                  </span>
                  {srv.title[lang]}
                </span>
              </button>
            );
          })}
        </div>
        <div
          aria-hidden="true"
          className="srv-chapter-progress absolute bottom-0 left-0 right-0 h-[2px] origin-left bg-[#2463BF] dark:bg-[#7BB0FF]"
          style={{ transform: 'scaleX(0)' }}
        />
      </nav>

      <div className="srv-chapters-wrap">
        {/* CHAPTER 01 — FITNESS */}
        <section id="fitness" className="service-chapter scroll-mt-32 py-16 sm:py-24 px-5 sm:px-8">
          <div className="mx-auto max-w-[1320px] grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6 space-y-4">
              {fitness.image && (
                <div className="overflow-hidden rounded-[28px] aspect-[4/4.2]">
                  <EditorialImage
                    src={fitness.image}
                    alt={fitness.title[lang]}
                    className="h-full w-full"
                    variant="vertical"
                    parallax
                  />
                </div>
              )}
              <div className="srv-reveal rounded-2xl bg-[#F2F2F4] dark:bg-[#101625] border border-transparent dark:border-white/10 p-5 flex flex-col justify-between gap-2">
                <span className="font-mono text-[10px] uppercase text-[#8A8D98] dark:text-[#7F8BA3]">
                  {lang === 'fr' ? 'HORAIRES & COURS COLLECTIFS' : 'CLUB HOURS & CLASSES'}
                </span>
                <p className="text-xs font-medium text-[#080808] dark:text-[#F4F6FB]">
                  {fitness.practicalNote[lang]}
                </p>
              </div>
            </div>

            <div className="lg:col-span-6 lg:pl-6 space-y-6">
              <p className="srv-reveal font-mono text-xs uppercase tracking-wider text-[#2463BF] dark:text-[#7BB0FF]">
                01 · {fitness.eyebrow[lang]}
              </p>
              <AnimatedText mode="scroll-color">
                <h2 className="text-4xl sm:text-5xl font-light tracking-[-0.03em] leading-[1.02] text-[#080808] dark:text-[#F4F6FB]">
                  {fitness.headline}
                </h2>
              </AnimatedText>
              <p className="srv-reveal text-base leading-relaxed text-[#363942] dark:text-[#CBD5E1]">
                {fitness.fullDesc[lang]}
              </p>

              <ul className="srv-reveal space-y-3 border-t border-[#080808]/10 dark:border-white/12 pt-6 text-sm text-[#363942] dark:text-[#CBD5E1]">
                {fitness.highlights[lang].map((h) => (
                  <li key={h} className="flex items-start gap-2.5">
                    <Check className="h-4 w-4 shrink-0 text-[#081B48] dark:text-[#7BB0FF] mt-0.5" aria-hidden="true" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>

              <div className="srv-reveal flex flex-wrap gap-3 pt-2">
                <MagneticButton strength={5}>
                  <button
                    type="button"
                    onClick={() => onOpenBooking({ type: 'visite', presetLabel: fitness.title[lang] })}
                    className="rounded-full bg-[#081B48] dark:bg-[#2463BF] px-6 py-3 text-xs font-medium text-white hover:bg-[#2463BF] dark:hover:bg-[#3A7AE0] transition-colors cursor-pointer"
                  >
                    {lang === 'fr' ? 'Réserver une visite' : 'Book a Visit'}
                  </button>
                </MagneticButton>
                <Link
                  to={localizePath('/#membership', lang)}
                  className="rounded-full border border-[#080808]/15 dark:border-white/20 px-6 py-3 text-xs font-medium text-[#080808] dark:text-[#F4F6FB] hover:bg-[#F2F2F4] dark:hover:bg-white/10 transition-colors"
                >
                  {lang === 'fr' ? 'Découvrir les abonnements' : 'Explore Memberships'}
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* CHAPTER 02 — WELLNESS */}
        <section
          id="wellness"
          className="service-chapter scroll-mt-32 bg-[#081B48] text-white py-16 sm:py-24 px-5 sm:px-8"
        >
          <div className="mx-auto max-w-[1320px] space-y-12">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-7">
                <p className="srv-reveal font-mono text-xs uppercase tracking-wider text-[#7BB0FF]">
                  02 · {wellness.eyebrow[lang]}
                </p>
                <AnimatedText mode="scroll-color" className="scroll-color-on-navy mt-3">
                  <h2 className="text-4xl sm:text-5xl font-light tracking-[-0.03em] leading-[1.02]">
                    {wellness.headline}
                  </h2>
                </AnimatedText>
              </div>
              <p className="srv-reveal lg:col-span-5 text-sm sm:text-base leading-relaxed text-white/80">
                {wellness.fullDesc[lang]}
              </p>
            </div>

            {wellness.image && (
              <div className="overflow-hidden rounded-[28px] aspect-[16/9]">
                <EditorialImage
                  src={wellness.image}
                  alt={wellness.title[lang]}
                  className="h-full w-full"
                  variant="calm"
                  parallax
                />
              </div>
            )}

            <div className="grid gap-8 lg:grid-cols-12 lg:items-center border-t border-white/15 pt-8">
              <div className="srv-reveal lg:col-span-8 grid gap-4 sm:grid-cols-2">
                {wellness.highlights[lang].map((h) => (
                  <div key={h} className="flex items-start gap-2.5 text-sm text-white/85">
                    <Check className="h-4 w-4 shrink-0 text-[#7BB0FF] mt-0.5" aria-hidden="true" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>
              <div className="srv-reveal lg:col-span-4 lg:text-right">
                <MagneticButton strength={5}>
                  <button
                    type="button"
                    onClick={() => onOpenBooking({ type: 'wellness', presetLabel: wellness.title[lang] })}
                    className="rounded-full bg-white px-6 py-3.5 text-xs font-semibold text-[#081B48] hover:bg-white/90 transition-colors cursor-pointer"
                  >
                    {wellness.ctaLabel[lang]}
                  </button>
                </MagneticButton>
              </div>
            </div>
          </div>
        </section>

        {/* CHAPTER 03 — CLINIQUE */}
        <section
          id="clinique"
          className="service-chapter scroll-mt-32 bg-[#F2F2F4] dark:bg-[#0D1322] text-[#080808] dark:text-[#F4F6FB] py-16 sm:py-24 px-5 sm:px-8 transition-colors duration-300"
        >
          <div className="mx-auto max-w-[1320px] grid gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-7 space-y-6">
              <p className="srv-reveal font-mono text-xs uppercase tracking-wider text-[#2463BF] dark:text-[#7BB0FF]">
                03 · {clinic.eyebrow[lang]}
              </p>
              <AnimatedText mode="scroll-color">
                <h2 className="text-4xl sm:text-5xl font-light tracking-[-0.03em] leading-[1.02] text-[#080808] dark:text-[#F4F6FB]">
                  {clinic.headline}
                </h2>
              </AnimatedText>
              <p className="srv-reveal text-base leading-relaxed text-[#363942] dark:text-[#CBD5E1]">
                {clinic.fullDesc[lang]}
              </p>

              <div className="space-y-4 pt-2">
                <div className="srv-reveal rounded-2xl bg-white dark:bg-[#141B2D] p-6 border border-[#080808]/6 dark:border-white/10">
                  <h3 className="text-base font-medium text-[#080808] dark:text-[#F4F6FB]">
                    {lang === 'fr' ? 'Infusions de vitamines' : 'Vitamin Infusions'}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#5E626E] dark:text-[#94A3B8]">
                    {lang === 'fr'
                      ? 'Prestation encadrée au sein de la clinique après échange préalable avec nos intervenants sur place.'
                      : 'Supervised clinic service preceded by an on-site suitability review.'}
                  </p>
                </div>

                <div className="srv-reveal rounded-2xl bg-white dark:bg-[#141B2D] p-6 border border-[#080808]/6 dark:border-white/10">
                  <h3 className="text-base font-medium text-[#080808] dark:text-[#F4F6FB]">
                    {lang === 'fr' ? 'Suppléments alimentaires & vitamines' : 'Dietary Supplements & Vitamins'}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#5E626E] dark:text-[#94A3B8]">
                    {lang === 'fr'
                      ? 'Sélection disponible directement au comptoir de la clinique ; références et disponibilité communiquées sur place.'
                      : 'Curated counter selection available at the clinic desk; current product inventory confirmed on site.'}
                  </p>
                </div>

                <div className="srv-reveal rounded-2xl bg-white dark:bg-[#141B2D] p-6 border border-[#080808]/6 dark:border-white/10">
                  <h3 className="text-base font-medium text-[#080808] dark:text-[#F4F6FB]">
                    {lang === 'fr' ? 'Blanchiment dentaire' : 'Teeth Whitening'}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#5E626E] dark:text-[#94A3B8]">
                    {lang === 'fr'
                      ? 'Procédures esthétiques réalisées sur rendez-vous ; nos professionnels vous orientent sur les précautions adaptées avant toute séance.'
                      : 'Aesthetic whitening procedures scheduled by appointment, with professional guidance on precautions prior to care.'}
                  </p>
                </div>
              </div>

              <div className="srv-reveal rounded-2xl bg-[#081B48] p-5 text-white text-xs leading-relaxed border border-white/10">
                <strong className="block font-mono uppercase tracking-wider text-[#7BB0FF] mb-1">
                  {lang === 'fr' ? 'AVANTAGE MEMBRE -10 % & PRÉCAUTIONS' : '-10% MEMBER BENEFIT & NOTICE'}
                </strong>
                {clinic.practicalNote[lang]}{' '}
                {lang === 'fr'
                  ? 'La remise de 10 % s’applique aux membres FIT IN selon les conditions en vigueur à l’accueil.'
                  : 'The 10% privilege applies to active FIT IN members subject to reception terms.'}
              </div>

              <div className="srv-reveal flex flex-wrap gap-3">
                <MagneticButton strength={5}>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenBooking({ type: 'clinique', presetLabel: clinic.title[lang] })
                    }
                    className="rounded-full bg-[#080808] dark:bg-[#2463BF] px-6 py-3 text-xs font-medium text-white hover:bg-[#081B48] dark:hover:bg-[#3A7AE0] transition-colors cursor-pointer"
                  >
                    {lang === 'fr' ? 'Prendre rendez-vous' : 'Book Appointment'}
                  </button>
                </MagneticButton>
                <button
                  type="button"
                  onClick={() =>
                    onOpenBooking({
                      type: 'clinique',
                      presetLabel:
                        lang === 'fr' ? 'Demande d’informations Clinique' : 'Clinic Information Request',
                    })
                  }
                  className="rounded-full border border-[#080808]/15 dark:border-white/20 bg-white dark:bg-[#141B2D] px-6 py-3 text-xs font-medium text-[#080808] dark:text-[#F4F6FB] hover:bg-[#080808]/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                >
                  {lang === 'fr' ? 'Demander des informations' : 'Request Information'}
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 lg:sticky lg:top-32">
              {clinic.image ? (
                <div className="overflow-hidden rounded-[28px] aspect-[4/4.8]">
                  <EditorialImage
                    src={clinic.image}
                    alt={clinic.title[lang]}
                    className="h-full w-full"
                    variant="vertical"
                    parallax
                  />
                </div>
              ) : (
                <div className="volta-hero-gradient rounded-[28px] p-8 sm:p-10 text-white aspect-[4/4.4] flex flex-col justify-between border border-white/10">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[#7BB0FF]">
                      03 · CLINIQUE FIT IN
                    </span>
                    <HeartPulse className="h-5 w-5 text-[#7BB0FF]" aria-hidden="true" />
                  </div>
                  <div className="space-y-4">
                    <p className="text-5xl font-light tracking-[-0.04em] tabular-nums">-10%</p>
                    <p className="text-xl font-light leading-snug">
                      {lang === 'fr'
                        ? 'Infusions de vitamines, suppléments & blanchiment dentaire à Yaoundé.'
                        : 'Vitamin infusions, supplements & teeth whitening in Yaoundé.'}
                    </p>
                  </div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-white/65 border-t border-white/15 pt-4">
                    {lang === 'fr'
                      ? 'Photographies officielles de la clinique en cours d’intégration'
                      : 'Official clinic photographs pending integration'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* CHAPTER 04 — COFFEE SHOP & LIFESTYLE */}
        <section id="coffee-shop" className="service-chapter scroll-mt-32 py-16 sm:py-24 px-5 sm:px-8">
          <div className="mx-auto max-w-[1320px] grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6 space-y-6">
              <p className="srv-reveal font-mono text-xs uppercase tracking-wider text-[#2463BF] dark:text-[#7BB0FF]">
                04 · {coffee.eyebrow[lang]}
              </p>
              <AnimatedText mode="scroll-color">
                <h2 className="text-4xl sm:text-5xl font-light tracking-[-0.03em] leading-[1.02] text-[#080808] dark:text-[#F4F6FB]">
                  {coffee.headline}
                </h2>
              </AnimatedText>
              <p className="srv-reveal text-base leading-relaxed text-[#363942] dark:text-[#CBD5E1]">
                {coffee.fullDesc[lang]}
              </p>
              <ul className="srv-reveal space-y-3 border-t border-[#080808]/10 dark:border-white/12 pt-6 text-sm text-[#363942] dark:text-[#CBD5E1]">
                {coffee.highlights[lang].map((h) => (
                  <li key={h} className="flex items-start gap-2.5">
                    <Check className="h-4 w-4 shrink-0 text-[#081B48] dark:text-[#7BB0FF] mt-0.5" aria-hidden="true" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
              <p className="srv-reveal text-xs text-[#8A8D98] dark:text-[#7F8BA3]">{coffee.practicalNote[lang]}</p>
              <button
                type="button"
                onClick={() => onOpenBooking({ type: 'visite', presetLabel: coffee.title[lang] })}
                className="srv-reveal rounded-full bg-[#081B48] dark:bg-[#2463BF] px-6 py-3 text-xs font-medium text-white hover:bg-[#2463BF] dark:hover:bg-[#3A7AE0] transition-colors cursor-pointer"
              >
                {coffee.ctaLabel[lang]}
              </button>
            </div>

            <div className="lg:col-span-6">
              {coffee.image && (
                <div className="overflow-hidden rounded-[28px] aspect-[4/4.5]">
                  <EditorialImage
                    src={coffee.image}
                    alt={coffee.title[lang]}
                    className="h-full w-full"
                    variant="horizontal"
                    parallax
                  />
                </div>
              )}
            </div>
          </div>
        </section>

        {/* CHAPTER 05 — SALLE DE RÉUNION */}
        <section
          id="salle-de-reunion"
          className="service-chapter scroll-mt-32 bg-[#F2F2F4] dark:bg-[#0D1322] py-16 sm:py-24 px-5 sm:px-8 transition-colors duration-300"
        >
          <div className="mx-auto max-w-[1320px] grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              {meeting.image ? (
                <div className="overflow-hidden rounded-[28px] aspect-[4/4.2]">
                  <EditorialImage
                    src={meeting.image}
                    alt={meeting.title[lang]}
                    className="h-full w-full"
                    variant="vertical"
                    parallax
                  />
                </div>
              ) : (
                <div className="volta-hero-gradient rounded-[28px] p-8 sm:p-10 text-white aspect-[4/4.2] flex flex-col justify-between border border-white/10">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[#7BB0FF]">
                      05 · {lang === 'fr' ? 'SALLE DE RÉUNION' : 'BOARDROOM'}
                    </span>
                    <Briefcase className="h-5 w-5 text-[#7BB0FF]" aria-hidden="true" />
                  </div>
                  <div className="space-y-4">
                    <p className="text-5xl font-light tracking-[-0.04em] tabular-nums">7</p>
                    <p className="text-xl font-light leading-snug">
                      {lang === 'fr'
                        ? 'Places confidentielles au cœur de FIT IN International Yaoundé.'
                        : 'Private executive seats inside FIT IN International Yaoundé.'}
                    </p>
                  </div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-white/65 border-t border-white/15 pt-4">
                    {lang === 'fr'
                      ? 'Photographies dédiées de la salle en cours d’intégration'
                      : 'Dedicated boardroom photographs pending integration'}
                  </p>
                </div>
              )}
            </div>

            <div className="lg:col-span-7 lg:pl-6 space-y-6">
              <p className="srv-reveal font-mono text-xs uppercase tracking-wider text-[#2463BF] dark:text-[#7BB0FF]">
                05 · {meeting.eyebrow[lang]}
              </p>
              <AnimatedText mode="scroll-color">
                <h2 className="text-4xl sm:text-5xl font-light tracking-[-0.03em] leading-[1.02] text-[#080808] dark:text-[#F4F6FB]">
                  {meeting.headline}
                </h2>
              </AnimatedText>
              <p className="srv-reveal text-base leading-relaxed text-[#363942] dark:text-[#CBD5E1]">
                {meeting.fullDesc[lang]}
              </p>
              <div aria-hidden="true" className="meeting-hairline h-px w-full bg-[#080808]/12 dark:bg-white/12" />
              <ul className="srv-reveal space-y-3 text-sm text-[#363942] dark:text-[#CBD5E1]">
                {meeting.highlights[lang].map((h) => (
                  <li key={h} className="flex items-start gap-2.5">
                    <Check className="h-4 w-4 shrink-0 text-[#081B48] dark:text-[#7BB0FF] mt-0.5" aria-hidden="true" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
              <p className="srv-reveal text-xs text-[#5E626E] dark:text-[#94A3B8]">{meeting.practicalNote[lang]}</p>
              <MagneticButton strength={5}>
                <button
                  type="button"
                  onClick={() =>
                    onOpenBooking({
                      type: 'salle-de-reunion',
                      presetLabel: meeting.title[lang],
                    })
                  }
                  className="srv-reveal group inline-flex items-center gap-2 rounded-full bg-[#080808] dark:bg-[#2463BF] px-6 py-3.5 text-xs font-medium text-white hover:bg-[#081B48] dark:hover:bg-[#3A7AE0] transition-colors cursor-pointer"
                >
                  <span>{meeting.ctaLabel[lang]}</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </button>
              </MagneticButton>
            </div>
          </div>
        </section>
      </div>

      {/* CTA Final */}
      <section className="bg-[#FFFFFF] dark:bg-[#060911] px-3 sm:px-6 py-12 transition-colors duration-300">
        <div className="volta-cta-gradient mx-auto max-w-[1360px] rounded-[28px] p-8 sm:p-14 text-white flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <h2 className="text-3xl sm:text-4xl font-light tracking-[-0.03em]">
              {lang === 'fr'
                ? 'TROUVEZ L’EXPÉRIENCE QUI VOUS CORRESPOND.'
                : 'FIND YOUR FIT.'}
            </h2>
            <p className="mt-2 text-sm text-white/80 max-w-xl">
              {lang === 'fr'
                ? 'Planifiez une visite guidée pour découvrir nos cinq espaces ou échanger avec notre équipe.'
                : 'Schedule a private walkthrough of all five universes with our reception team.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <MagneticButton strength={5}>
              <button
                type="button"
                onClick={() => onOpenBooking({ type: 'visite' })}
                className="rounded-full bg-white px-6 py-3 text-xs font-semibold text-[#081B48] hover:bg-white/90 transition-colors cursor-pointer"
              >
                {lang === 'fr' ? 'Réserver une visite' : 'Book a Visit'}
              </button>
            </MagneticButton>
            <Link
              to={localizePath('/contact', lang)}
              className="rounded-full border border-white/30 px-6 py-3 text-xs font-medium text-white hover:bg-white/10 transition-colors"
            >
              {lang === 'fr' ? 'Contacter FIT IN' : 'Contact FIT IN'}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

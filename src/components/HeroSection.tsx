import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Pause, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PARALLAX_INTENSITY } from '../animations/config';
import { EASE } from '../animations/easings';
import { buildHomeHeroTimeline } from '../animations/timelines';
import { MEDIA_ASSETS } from '../config/media';
import { localizePath } from '../config/routes';
import { Lang } from '../types';
import { useMotionContext } from './animations/MotionProvider';
import { MagneticButton } from './animations/MagneticButton';

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  lang: Lang;
  onBookVisit: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ lang, onBookVisit }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const titleWrapRef = useRef<HTMLHeadingElement>(null);
  const athleteRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const subtitleRef = useRef<HTMLDivElement>(null);
  const clinicCardRef = useRef<HTMLAnchorElement>(null);

  const [videoSupported, setVideoSupported] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [videoPaused, setVideoPaused] = useState(false);

  const { reducedMotion, parallaxFactor, hasPlayedIntro, markIntroPlayed } =
    useMotionContext();
  const showVideo = videoSupported && !videoFailed && !reducedMotion;

  useEffect(() => {
    const probe = document.createElement('video');
    setVideoSupported(Boolean(probe.canPlayType('video/mp4')));
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!showVideo || !video) return;
    if (videoPaused) {
      video.pause();
      return;
    }

    let active = true;
    const play = () => {
      video.play().catch((error: DOMException) => {
        if (active && error.name !== 'AbortError') setVideoFailed(true);
      });
    };
    const observer =
      typeof IntersectionObserver === 'undefined'
        ? null
        : new IntersectionObserver(([entry]) => {
            if (!active) return;
            if (entry?.isIntersecting) play();
            else video.pause();
          });

    if (observer) observer.observe(video);
    else play();

    return () => {
      active = false;
      observer?.disconnect();
      video.pause();
    };
  }, [showVideo, videoPaused]);

  // Orchestrated Level 1 Signature Entrance + Multi-layer Parallax into Section 02
  useEffect(() => {
    if (reducedMotion || !containerRef.current) {
      markIntroPlayed();
      return;
    }

    const isInitialVisit = !hasPlayedIntro;

    const ctx = gsap.context(() => {
      const titleLines = containerRef.current?.querySelectorAll('.hero-title-word') ?? null;
      const microFacts = containerRef.current?.querySelectorAll('.hero-micro-fact') ?? null;

      const tl = buildHomeHeroTimeline(
        {
          glowEl: glowRef.current,
          titleLines,
          athleteEl: athleteRef.current,
          microFacts,
          actionsEl: actionsRef.current,
          subtitleEl: subtitleRef.current,
          clinicCardEl: clinicCardRef.current,
        },
        { isInitialVisit },
      );

      tl.eventCallback('onComplete', () => {
        markIntroPlayed();
      });

      if (parallaxFactor > 0 && titleWrapRef.current && athleteRef.current) {
        gsap.to(titleWrapRef.current, {
          y: PARALLAX_INTENSITY.heroTitleY * parallaxFactor,
          ease: EASE.linear,
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });

        gsap.to(athleteRef.current, {
          y: PARALLAX_INTENSITY.heroAthleteY * parallaxFactor,
          ease: EASE.linear,
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }
    }, containerRef);

    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, reducedMotion, parallaxFactor]);

  const headlineWords =
    lang === 'fr'
      ? ['RÉVÉLEZ', 'VOTRE', 'POTENTIEL']
      : ['BUILD', 'YOUR', 'BEST', 'SELF'];

  const athleteDescription =
    lang === 'fr'
      ? 'Athlète FIT IN International réalisant un tirage à l’haltère en position de planche'
      : 'FIT IN International athlete performing a dumbbell plank row';
  const pauseLabel = lang === 'fr' ? 'Mettre l’animation en pause' : 'Pause animation';
  const playLabel = lang === 'fr' ? 'Reprendre l’animation' : 'Play animation';

return (
    <section id="hero" className="bg-white dark:bg-[#060911] p-2 sm:p-3 transition-colors duration-300">
      <div
        ref={containerRef}
        className="fit-hero relative isolate flex w-full flex-col justify-between overflow-hidden rounded-[24px] text-white sm:rounded-[32px]"
      >
        <div ref={glowRef} aria-hidden="true" className="fit-hero-glow pointer-events-none absolute inset-0" />

        <div className="relative flex flex-1 flex-col items-center justify-center">
          <div className="pointer-events-none relative z-20 w-full px-3 text-center sm:px-6">
            <p className="hero-micro-fact mb-4 text-xs font-medium uppercase tracking-[0.17em] text-white/90">
              FIT IN International · Yaoundé
            </p>
            <h1
              ref={titleWrapRef}
              aria-label={headlineWords.join(' ')}
              className="fit-hero-title font-light uppercase text-white"
            >
              <span aria-hidden="true">
                {headlineWords.map((word, index) => (
                  <React.Fragment key={word}>
                    {index > 0 && ' '}
                    <span className="fit-hero-word inline-block">
                      <span className="hero-title-word inline-block">{word}</span>
                    </span>
                  </React.Fragment>
                ))}
              </span>
            </h1>
          </div>

          <div ref={athleteRef} className="fit-hero-stage relative">
            <div className="fit-hero-media aspect-video w-full">
              {showVideo ? (
                <video
                  ref={videoRef}
                  src={MEDIA_ASSETS.hero.videoMp4}
                  muted
                  loop
                  playsInline
                  poster={MEDIA_ASSETS.hero.fallbackImage}
                  onError={() => setVideoFailed(true)}
                  aria-label={athleteDescription}
                  className="block size-full select-none object-contain"
                />
              ) : (
                <img
                  src={MEDIA_ASSETS.hero.fallbackImage}
                  width={960}
                  height={540}
                  alt={athleteDescription}
                  fetchPriority="high"
                  decoding="async"
                  className="block size-full select-none object-contain"
                />
              )}
            </div>
            {showVideo && (
              <button
                type="button"
                onClick={() => setVideoPaused((paused) => !paused)}
                aria-label={videoPaused ? playLabel : pauseLabel}
                className="absolute bottom-2 left-4 grid size-11 place-items-center rounded-full border border-white/40 bg-[#061729]/90 text-white transition-colors hover:bg-[#184989] focus-visible:outline-2 focus-visible:outline-offset-2 sm:left-7"
              >
                {videoPaused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
              </button>
            )}
          </div>
        </div>

        <div className="relative z-30 mx-auto grid w-full max-w-[1536px] gap-4 px-5 pt-4 pb-6 sm:px-9 sm:pb-8 lg:grid-cols-[1fr_auto_1fr] lg:items-end">
          <div ref={actionsRef} className="flex flex-wrap items-center gap-2.5">
            <Link
              to={localizePath('/a-propos', lang)}
              className="rounded-full border border-white/30 bg-white/10 px-4 py-2.5 text-xs font-medium text-white transition-colors hover:bg-white/20"
            >
              {lang === 'fr' ? 'Découvrir FIT IN' : 'Discover FIT IN'}
            </Link>
            <MagneticButton strength={6}>
              <button
                type="button"
                onClick={onBookVisit}
                className="cursor-pointer rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-[#081B48] transition-colors hover:bg-white/90"
              >
                {lang === 'fr' ? 'Réserver une visite' : 'Book a Visit'}
              </button>
            </MagneticButton>
          </div>

          <div ref={subtitleRef} className="-order-1 lg:order-0 lg:text-center">
            <p className="text-sm font-medium text-white sm:text-base">
              {lang === 'fr' ? 'Fitness · Wellness · Clinique' : 'Fitness · Wellness · Clinic'}
            </p>
          </div>

          <Link
            ref={clinicCardRef}
            to={localizePath('/services#clinique', lang)}
            className="group flex max-w-[280px] items-center gap-3 rounded-2xl border border-white/20 bg-[#173C74]/60 px-3 py-2.5 transition-colors duration-300 hover:bg-[#1B4CA1] lg:mr-28 lg:justify-self-end"
          >
            <span className="text-xl font-light tracking-tight text-white tabular-nums">−10%</span>
            <span className="text-[11px] leading-snug text-white/90">
              {lang === 'fr'
                ? 'Avantage membres à la Clinique FIT IN (selon conditions)'
                : 'Member privilege at FIT IN Clinic (subject to terms)'}
            </span>
            <ArrowUpRight size={16} aria-hidden="true" className="shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </div>
    </section>
  );
};

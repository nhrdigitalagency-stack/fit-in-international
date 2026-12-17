import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Pause, Play } from 'lucide-react';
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
    setVideoSupported(Boolean(probe.canPlayType('video/webm; codecs="vp9"')));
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

  const checkVideoTransparency = (event: React.SyntheticEvent<HTMLVideoElement>) => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const context = canvas.getContext('2d');
    if (!context) return;
    // Some decoders play VP9 but discard the WebM alpha channel.
    context.drawImage(event.currentTarget, 0, 0, 1, 1, 0, 0, 1, 1);
    if (context.getImageData(0, 0, 1, 1).data[3] !== 0) setVideoFailed(true);
  };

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
  const athleteMediaClass =
    'w-[90%] sm:w-[82%] max-h-[40vh] sm:max-h-[45vh] lg:max-h-[48vh] h-auto aspect-[120/67] object-contain select-none';
  const pauseLabel = lang === 'fr' ? 'Mettre l’animation en pause' : 'Pause animation';
  const playLabel = lang === 'fr' ? 'Reprendre l’animation' : 'Play animation';

  return (
    <section id="hero" className="bg-white dark:bg-[#060911] p-2 sm:p-3 transition-colors duration-300">
      <div
        ref={containerRef}
        className="relative min-h-[calc(100vh-1rem)] sm:min-h-[calc(100vh-1.5rem)] w-full overflow-hidden rounded-[24px] sm:rounded-[32px] bg-[#081B48] flex flex-col justify-between text-white pt-24 sm:pt-28 lg:pt-32"
      >
        <div
          ref={glowRef}
          aria-hidden="true"
          className="volta-hero-gradient pointer-events-none absolute inset-0"
        />

        {/* Monumental Title + Layered Cutout Athlete with explicit Header clearance */}
        <div className="relative z-10 flex-1 flex flex-col justify-center items-center px-3 sm:px-6 pt-2 pb-4">
          <div className="relative z-10 w-full text-center select-none pointer-events-none">
            <h1
              ref={titleWrapRef}
              aria-label={lang === 'fr' ? 'RÉVÉLEZ VOTRE POTENTIEL' : 'BUILD YOUR BEST SELF'}
              className="font-light uppercase tracking-[-0.045em] leading-[0.9] text-white/95"
              style={{
                fontSize:
                  lang === 'fr'
                    ? 'clamp(2.1rem, 7.1vw, 7.2rem)'
                    : 'clamp(2.35rem, 8vw, 8.2rem)',
              }}
            >
              <span className="sr-only">
                {lang === 'fr' ? 'RÉVÉLEZ VOTRE POTENTIEL' : 'BUILD YOUR BEST SELF'}
              </span>
              <span aria-hidden="true" className="inline-flex flex-wrap justify-center gap-x-[0.2em]">
                {headlineWords.map((word, idx) => (
                  <span key={`${word}-${idx}`} className="inline-block overflow-hidden py-1">
                    <span className="hero-title-word inline-block">{word}</span>
                  </span>
                ))}
              </span>
            </h1>
          </div>

          <div
            ref={athleteRef}
            className="relative z-20 -mt-4 sm:-mt-8 lg:-mt-14 w-full max-w-[900px] pointer-events-none flex justify-center"
          >
            {showVideo ? (
              <>
                <video
                  ref={videoRef}
                  src={MEDIA_ASSETS.hero.videoWebm}
                  muted
                  loop
                  playsInline
                  poster={MEDIA_ASSETS.hero.fallbackImage}
                  onLoadedData={checkVideoTransparency}
                  onError={() => setVideoFailed(true)}
                  aria-label={athleteDescription}
                  className={athleteMediaClass}
                />
                <button
                  type="button"
                  onClick={() => setVideoPaused((paused) => !paused)}
                  aria-label={videoPaused ? playLabel : pauseLabel}
                  className="pointer-events-auto absolute -bottom-6 right-[4%] grid size-9 place-items-center rounded-full border border-white/40 bg-[#081B48] text-white hover:bg-[#1B4CA1] focus-visible:outline-2 focus-visible:outline-offset-2 md:bottom-2"
                >
                  {videoPaused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
                </button>
              </>
            ) : (
              <img
                src={MEDIA_ASSETS.hero.fallbackImage}
                width={960}
                height={536}
                alt={athleteDescription}
                fetchPriority="high"
                decoding="async"
                className={athleteMediaClass}
              />
            )}
            <div className="hero-micro-fact absolute inset-x-0 top-full mt-2 hidden text-center text-[11px] leading-tight text-white/85 md:block">
              <p className="font-medium text-white">
                {lang === 'fr' ? 'Fitness · Wellness · Clinique' : 'Fitness · Wellness · Clinic'}
              </p>
              <p className="text-white/65">Yaoundé · Cameroun</p>
            </div>
          </div>

          {/* Layer 3: Micro Facts aligned cleanly in hero plane */}
          <div className="hidden md:flex items-center justify-between w-full max-w-[1320px] px-4 lg:px-8 absolute top-[56%] left-1/2 -translate-x-1/2 z-20 pointer-events-none text-[11px] leading-tight text-white/85">
            <div className="hero-micro-fact">
              <p className="font-medium text-white">Gym · Sauna · Hammam</p>
              <p className="text-white/65">
                {lang === 'fr' ? 'Lobby & Salle de réunion' : 'Lobby & Meeting Room'}
              </p>
            </div>
            <div className="hero-micro-fact text-right pr-4 lg:pr-10">
              <p className="font-medium text-white">
                {lang === 'fr' ? 'Visite sur rendez-vous' : 'Guided Club Tour'}
              </p>
              <p className="text-white/65">FIT IN International</p>
            </div>
          </div>
        </div>

        {/* Bottom Row: CTAs Left + Editorial Subtitle Center + Blue -10% Card Right */}
        <div className="relative z-30 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between px-5 pb-6 sm:px-9 sm:pb-8">
          <div ref={actionsRef} className="flex flex-wrap items-center gap-2.5">
            <Link
              to={localizePath('/a-propos', lang)}
              className="rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-medium text-white backdrop-blur-sm hover:bg-white/20 transition-colors"
            >
              {lang === 'fr' ? 'Découvrir FIT IN' : 'Discover FIT IN'}
            </Link>
            <MagneticButton strength={6}>
              <button
                type="button"
                onClick={onBookVisit}
                className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#081B48] hover:bg-white/90 transition-colors cursor-pointer"
              >
                {lang === 'fr' ? 'Réserver une visite' : 'Book a Visit'}
              </button>
            </MagneticButton>
          </div>

          <div ref={subtitleRef} className="text-left sm:text-center">
            <p className="text-lg sm:text-xl font-light leading-tight text-white">
              Fitness. Wellness.
              <span className="block font-medium">Lifestyle.</span>
            </p>
          </div>

          <Link
            ref={clinicCardRef}
            to={localizePath('/services#clinique', lang)}
            className="group flex items-center gap-4 rounded-2xl border border-white/15 bg-[#1B4CA1]/75 p-3.5 backdrop-blur-md max-w-[290px] hover:bg-[#1B4CA1]/90 transition-all duration-300 hover:-translate-y-0.5"
          >
            <div className="flex-1 min-w-0">
              <p className="text-2xl font-light tracking-tight text-white tabular-nums">
                -10%
              </p>
              <div className="mt-1.5 flex items-center" aria-hidden="true">
                <span className="h-4 w-4 rounded-full border border-white/60 transition-transform duration-300 group-hover:translate-x-0.5" />
                <span className="-ml-1.5 h-4 w-4 rounded-full border border-white/60 transition-transform duration-300 group-hover:translate-x-1" />
                <span className="-ml-1.5 h-4 w-4 rounded-full border border-white/60 transition-transform duration-300 group-hover:translate-x-1.5" />
              </div>
              <p className="mt-2 text-[10px] leading-snug text-white/80">
                {lang === 'fr'
                  ? 'Avantage membres à la Clinique FIT IN (selon conditions)'
                  : 'Member privilege at FIT IN Clinic (subject to terms)'}
              </p>
            </div>
            <img
              src={MEDIA_ASSETS.hero.miniCardImage}
              width={64}
              height={80}
              alt="Coffee Shop FIT IN International"
              referrerPolicy="no-referrer"
              className="h-20 w-16 rounded-xl object-cover shrink-0 border border-white/15 transition-transform duration-500 group-hover:scale-105"
            />
          </Link>
        </div>
      </div>
    </section>
  );
};

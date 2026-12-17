import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SCROLL_DEFAULTS } from '../animations/config';
import { EASE } from '../animations/easings';
import { createHairlineDraw } from '../animations/scroll';
import { MEDIA_ASSETS } from '../config/media';
import { localizePath } from '../config/routes';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { BookingContext, Lang } from '../types';
import { SEOHead } from '../components/shared/SEOHead';
import { PageHero } from '../components/animations/PageHero';
import { AnimatedText } from '../components/animations/AnimatedText';
import { EditorialImage } from '../components/animations/EditorialImage';
import { MagneticButton } from '../components/animations/MagneticButton';
import { CoachesCarousel } from '../components/CoachesCarousel';

gsap.registerPlugin(ScrollTrigger);

interface AboutPageProps {
  lang: Lang;
  onOpenBooking: (ctx: BookingContext) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ lang, onOpenBooking }) => {
  const pageRef = useRef<HTMLDivElement>(null);

  useScrollAnimation(pageRef, () => {
    gsap.utils.toArray<HTMLElement>('.about-block-anim').forEach((el) => {
      gsap.fromTo(
        el,
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.72,
          ease: EASE.out,
          clearProps: 'transform',
          scrollTrigger: { trigger: el, start: SCROLL_DEFAULTS.start, once: true },
        },
      );
    });

    gsap.utils.toArray<HTMLElement>('.philo-row').forEach((row) => {
      const line = row.querySelector('.philo-line');
      const num = row.querySelector('.philo-num');
      const body = row.querySelectorAll('.philo-text');

      if (line) createHairlineDraw(line, row);

      if (num) {
        gsap.fromTo(
          num,
          { yPercent: 75, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.75,
            ease: EASE.outCrisp,
            clearProps: 'transform',
            scrollTrigger: { trigger: row, start: SCROLL_DEFAULTS.start, once: true },
          },
        );
      }

      if (body.length > 0) {
        gsap.fromTo(
          body,
          { y: 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            stagger: 0.08,
            duration: 0.65,
            ease: EASE.out,
            clearProps: 'transform',
            scrollTrigger: { trigger: row, start: SCROLL_DEFAULTS.start, once: true },
          },
        );
      }
    });

    gsap.fromTo(
      '.philo-rail-fill',
      { scaleY: 0 },
      {
        scaleY: 1,
        ease: EASE.linear,
        scrollTrigger: {
          trigger: '.philo-list-wrap',
          start: 'top 75%',
          end: 'bottom 60%',
          scrub: 0.2,
        },
      },
    );
  });

  const philosophyPillars =
    lang === 'fr'
      ? [
          {
            num: '01',
            title: 'Performance',
            desc: 'Des équipements sélectionnés pour la qualité du mouvement et un accompagnement attentif vers des progrès durables.',
          },
          {
            num: '02',
            title: 'Bien-être',
            desc: 'L’équilibre après l’effort grâce aux espaces sauna, hammam et moments calmes pensés pour relâcher la pression.',
          },
          {
            num: '03',
            title: 'Santé',
            desc: 'Une approche préventive et structurée prolongée par la Clinique FIT IN dans un cadre rassurant.',
          },
          {
            num: '04',
            title: 'Excellence',
            desc: 'Le soin porté à l’accueil, à la propreté des espaces et à la cohérence de l’expérience membre au quotidien.',
          },
        ]
      : [
          {
            num: '01',
            title: 'Performance',
            desc: 'Carefully curated training equipment and attentive coaching geared toward consistent, lasting progress.',
          },
          {
            num: '02',
            title: 'Wellness',
            desc: 'Post-session restoration through separate Sauna, Hammam and quiet architectural pause spaces.',
          },
          {
            num: '03',
            title: 'Health',
            desc: 'A preventive, vitality-oriented approach extended by the FIT IN Clinic in a reassuring setting.',
          },
          {
            num: '04',
            title: 'Excellence',
            desc: 'Rigorous attention to hospitality, hygiene and consistency across every member touchpoint.',
          },
        ];

  const commitments =
    lang === 'fr'
      ? [
          {
            title: 'Accompagnement personnalisé',
            desc: 'Chaque visiteur est orienté selon ses objectifs : entraînement libre, cours collectifs, récupération ou rendez-vous clinique.',
          },
          {
            title: 'Confort & fluidité des espaces',
            desc: 'L’architecture réunit gym, thermes, clinique, coffee shop, lobby et salle de réunion sans friction.',
          },
          {
            title: 'Attention portée aux membres',
            desc: 'Accueil dédié, avantages membres sur les prestations complémentaires et suivi de vos demandes via WhatsApp.',
          },
        ]
      : [
          {
            title: 'Tailored orientation',
            desc: 'Each member is guided cleanly across strength training, studio classes, thermal recovery or clinic visits.',
          },
          {
            title: 'Seamless architectural comfort',
            desc: 'Gym floor, thermal suites, clinic, coffee shop, lobby and meeting room work together effortlessly.',
          },
          {
            title: 'Dedicated member care',
            desc: 'Attentive reception, member privileges across services and responsive WhatsApp concierge support.',
          },
        ];

  return (
    <div ref={pageRef} className="bg-[#FFFFFF] dark:bg-[#060911] text-[#080808] dark:text-[#F4F6FB] transition-colors duration-300">
      <SEOHead routeKey="about" path={localizePath('/a-propos', lang)} lang={lang} />

      <PageHero
        kicker={lang === 'fr' ? 'À PROPOS · FIT IN INTERNATIONAL' : 'ABOUT · FIT IN INTERNATIONAL'}
        titleLine1={lang === 'fr' ? 'BIEN AU-DELÀ' : 'BEYOND'}
        titleLine2={lang === 'fr' ? 'DU FITNESS.' : 'FITNESS.'}
        subtitle={
          lang === 'fr'
            ? 'Un club de fitness et centre de bien-être à Yaoundé pensé comme un écosystème complet où entraînement physique, récupération thermale, soins et vie professionnelle cohabitent avec naturel.'
            : 'A premium fitness club and wellness center in Yaoundé designed as an integrated ecosystem where physical training, thermal recovery, care and business life coexist seamlessly.'
        }
        image={MEDIA_ASSETS.facilities.gymFloor}
      />

      <section className="py-16 sm:py-24 px-5 sm:px-8">
        <div className="mx-auto max-w-[1320px] grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-[28px] aspect-[4/4.6]">
              <EditorialImage
                src={MEDIA_ASSETS.about.mainImage}
                alt={lang === 'fr' ? 'Façade du club FIT IN International à Yaoundé' : 'FIT IN International club exterior in Yaoundé'}
                className="h-full w-full"
                variant="horizontal"
                parallax
              />
            </div>
          </div>
          <div className="about-block-anim lg:col-span-6 space-y-6 lg:pl-6">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#2463BF] dark:text-[#7BB0FF]">
              {lang === 'fr' ? 'QUI SOMMES-NOUS ?' : 'WHO WE ARE'}
            </p>
            <AnimatedText mode="scroll-color">
              <h2 className="text-3xl sm:text-4xl font-light tracking-[-0.03em] leading-[1.12] text-[#080808] dark:text-[#F4F6FB]">
                {lang === 'fr'
                  ? 'Une expérience globale pensée pour ceux qui exigent cohérence et sérénité.'
                  : 'A holistic experience crafted for those who value consistency and composure.'}
              </h2>
            </AnimatedText>
            <p className="text-sm sm:text-base leading-relaxed text-[#5E626E] dark:text-[#94A3B8]">
              {lang === 'fr'
                ? 'FIT IN International propose à Yaoundé (Golf Bastos · Mont Fébé) une approche qui dépasse le cadre d’une salle de sport traditionnelle. Nos formules sont conçues comme des packages complets intégrant accès sportif, détente au sauna et hammam, espace clinique et lieux calmes pour travailler ou recevoir.'
                : 'FIT IN International brings to Yaoundé (Golf Bastos · Mont Fébé) a premium fitness club experience that goes far beyond a standard gym. Our packages unite athletic training, Sauna & Hammam recovery, an on-site Clinic, and quiet Lobby & boardroom spaces.'}
            </p>
            <p className="text-sm leading-relaxed text-[#5E626E] dark:text-[#94A3B8]">
              {lang === 'fr'
                ? 'Notre ambition est simple : offrir un cadre soigné, fiable et accueillant où prendre soin de sa vitalité s’inscrit naturellement dans votre agenda.'
                : 'Our ambition is clear: deliver a refined, dependable environment where taking care of your vitality fits naturally into your schedule.'}
            </p>
          </div>
        </div>
      </section>

      <section className="bg-[#F2F2F4] dark:bg-[#0D1322] py-16 sm:py-24 px-5 sm:px-8 transition-colors duration-300">
        <div className="mx-auto max-w-[1320px]">
          <div className="about-block-anim max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#8A8D98] dark:text-[#7F8BA3]">
              {lang === 'fr' ? 'NOTRE PHILOSOPHIE' : 'OUR PHILOSOPHY'}
            </p>
            <AnimatedText mode="scroll-color" className="mt-2">
              <h2 className="text-4xl sm:text-5xl font-light tracking-[-0.03em] text-[#080808] dark:text-[#F4F6FB]">
                {lang === 'fr' ? 'Quatre piliers directeurs.' : 'Four Guiding Pillars.'}
              </h2>
            </AnimatedText>
          </div>

          <div className="philo-list-wrap relative mt-12 border-b border-[#080808]/10 dark:border-white/12 pl-0 md:pl-6">
            <div
              aria-hidden="true"
              className="hidden md:block absolute left-0 top-0 bottom-0 w-[2px] bg-[#080808]/8 dark:bg-white/10"
            >
              <div className="philo-rail-fill h-full w-full origin-top bg-[#2463BF] dark:bg-[#7BB0FF]" />
            </div>
            {philosophyPillars.map((pillar) => (
              <div key={pillar.num} className="philo-row relative">
                <div aria-hidden="true" className="philo-line h-px w-full bg-[#080808]/12 dark:bg-white/12" />
                <div className="grid gap-4 py-8 md:grid-cols-12 md:items-baseline">
                  <span className="md:col-span-2 overflow-hidden">
                    <span className="philo-num block font-light text-4xl sm:text-5xl tracking-tight text-[#081B48] dark:text-[#7BB0FF]">
                      {pillar.num}
                    </span>
                  </span>
                  <h3 className="philo-text md:col-span-4 text-2xl font-normal text-[#080808] dark:text-[#F4F6FB]">
                    {pillar.title}
                  </h3>
                  <p className="philo-text md:col-span-6 text-sm sm:text-base leading-relaxed text-[#5E626E] dark:text-[#94A3B8]">
                    {pillar.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#FFFFFF] dark:bg-[#060911] py-16 sm:py-24 px-5 sm:px-8 transition-colors duration-300">
        <div className="mx-auto max-w-[1320px] grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="about-block-anim lg:col-span-6 space-y-8">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#2463BF] dark:text-[#7BB0FF]">
                {lang === 'fr' ? 'VISION & ENGAGEMENTS' : 'VISION & COMMITMENTS'}
              </p>
              <AnimatedText mode="scroll-color" className="mt-2">
                <h2 className="text-3xl sm:text-4xl font-light tracking-[-0.03em] text-[#080808] dark:text-[#F4F6FB]">
                  {lang === 'fr'
                    ? 'Qualité d’accueil, progression et confort.'
                    : 'Hospitality, steady progress and comfort.'}
                </h2>
              </AnimatedText>
            </div>

            <div className="space-y-6">
              {commitments.map((item) => (
                <div key={item.title} className="border-t border-[#080808]/10 dark:border-white/12 pt-5">
                  <h3 className="text-base font-medium text-[#080808] dark:text-[#F4F6FB]">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#5E626E] dark:text-[#94A3B8]">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-[28px] aspect-[16/12]">
              <EditorialImage
                src={MEDIA_ASSETS.facilities.wellnessSauna}
                alt="Wellness FIT IN"
                className="h-full w-full"
                variant="calm"
                parallax
              />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#081B48] text-white py-16 sm:py-24 px-5 sm:px-8">
        <div className="mx-auto max-w-[1320px] grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="about-block-anim lg:col-span-5 space-y-5">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#7BB0FF]">
              {lang === 'fr' ? 'NOS INFRASTRUCTURES' : 'OUR FACILITIES'}
            </p>
            <AnimatedText mode="scroll-color" className="scroll-color-on-navy">
              <h2 className="text-3xl sm:text-4xl font-light tracking-[-0.03em] leading-[1.1]">
                {lang === 'fr'
                  ? 'Des espaces pensés du plateau sportif jusqu’à la détente.'
                  : 'Spaces designed from active floor to quiet recovery.'}
              </h2>
            </AnimatedText>
            <p className="text-sm leading-relaxed text-white/80">
              {lang === 'fr'
                ? 'Explorez en images nos zones Fitness, Thermes, Coffee Shop et rendez-vous communautaires dans la galerie.'
                : 'Explore our Fitness, Thermal, Coffee Shop and community moments inside the gallery.'}
            </p>
            <MagneticButton strength={5}>
              <Link
                to={localizePath('/galerie', lang)}
                className="group inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-semibold text-[#081B48] hover:bg-white/90 transition-colors"
              >
                <span>{lang === 'fr' ? 'Visiter la galerie' : 'Open Gallery'}</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </MagneticButton>
          </div>
          <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
            <div className="overflow-hidden rounded-2xl aspect-[4/4.5]">
              <EditorialImage
                src={MEDIA_ASSETS.facilities.coffeeShop}
                alt="Coffee Shop FIT IN"
                className="h-full w-full"
                variant="vertical"
                parallax={-5}
              />
            </div>
            <div className="overflow-hidden rounded-2xl aspect-[4/4.5] sm:mt-8">
              <EditorialImage
                src={MEDIA_ASSETS.facilities.gymFloor}
                alt="Gym FIT IN"
                className="h-full w-full"
                variant="vertical"
                parallax={-12}
              />
            </div>
          </div>
        </div>
      </section>

      <CoachesCarousel
        lang={lang}
        onBookCoaching={(label) => onOpenBooking({ type: 'fitness', presetLabel: label })}
      />

      <section className="bg-[#FFFFFF] dark:bg-[#060911] py-16 sm:py-20 px-5 sm:px-8 transition-colors duration-300">
        <div className="about-block-anim mx-auto max-w-[1320px] rounded-[28px] bg-[#F2F2F4] dark:bg-[#101625] border border-transparent dark:border-white/10 p-8 sm:p-14 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <h2 className="text-3xl sm:text-4xl font-light tracking-[-0.03em] text-[#080808] dark:text-[#F4F6FB]">
              {lang === 'fr'
                ? 'Découvrez nos espaces sur place.'
                : 'Experience our spaces in person.'}
            </h2>
            <p className="mt-2 text-sm text-[#5E626E] dark:text-[#94A3B8]">
              {lang === 'fr'
                ? 'Explorez nos cinq univers de services ou planifiez une visite guidée avec notre équipe.'
                : 'Browse our five service universes or schedule a guided club tour with reception.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to={localizePath('/services', lang)}
              className="rounded-full border border-[#080808]/15 dark:border-white/20 bg-white dark:bg-[#141B2D] px-6 py-3 text-xs font-medium text-[#080808] dark:text-[#F4F6FB] hover:bg-[#080808] dark:hover:bg-white hover:text-white dark:hover:text-[#081B48] transition-colors"
            >
              {lang === 'fr' ? 'Voir nos services' : 'View Services'}
            </Link>
            <MagneticButton strength={5}>
              <button
                type="button"
                onClick={() => onOpenBooking({ type: 'visite' })}
                className="rounded-full bg-[#081B48] dark:bg-[#2463BF] px-6 py-3 text-xs font-medium text-white hover:bg-[#2463BF] dark:hover:bg-[#3A7AE0] transition-colors cursor-pointer"
              >
                {lang === 'fr' ? 'Réserver une visite' : 'Book a Visit'}
              </button>
            </MagneticButton>
          </div>
        </div>
      </section>
    </div>
  );
};

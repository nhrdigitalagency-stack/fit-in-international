import React, { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { EASE } from '../animations/easings';
import { runFlipLayout } from '../animations/transitions';
import { MEDIA_ASSETS } from '../config/media';
import { localizePath } from '../config/routes';
import { GALLERY_CATEGORIES, GALLERY_ITEMS, GalleryCategory } from '../data/gallery';
import { BookingContext, Lang } from '../types';
import { SEOHead } from '../components/shared/SEOHead';
import { PageHero } from '../components/animations/PageHero';
import { AnimatedText } from '../components/animations/AnimatedText';
import { useMotionContext } from '../components/animations/MotionProvider';
import { GalleryLightbox } from '../components/gallery/GalleryLightbox';
import { useScrollAnimation } from '../hooks/useScrollAnimation';

gsap.registerPlugin(Flip);

interface GalleryPageProps {
  lang: Lang;
  onOpenBooking: (ctx: BookingContext) => void;
}

export const GalleryPage: React.FC<GalleryPageProps> = ({ lang, onOpenBooking }) => {
  const [filter, setFilter] = useState<GalleryCategory>('all');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const filterBarRef = useRef<HTMLDivElement>(null);
  const cardsFlipState = useRef<Flip.FlipState | null>(null);
  const pillFlipState = useRef<Flip.FlipState | null>(null);
  const { reducedMotion } = useMotionContext();

  const visibleItems =
    filter === 'all'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === filter);

  useScrollAnimation(gridRef, (ctx) => {
    const photos = ctx.selector?.('.gallery-card-reveal') ?? [];
    photos.forEach((photo) => {
      gsap.fromTo(
        photo,
        { y: 14, opacity: 0.65 },
        {
          y: 0,
          opacity: 1,
          duration: 0.58,
          ease: EASE.outCrisp,
          clearProps: 'transform,opacity',
          immediateRender: false,
          scrollTrigger: { trigger: photo, start: 'top 94%', once: true },
        },
      );
    });
  }, [filter]);

  useLayoutEffect(() => {
    if (reducedMotion) {
      cardsFlipState.current = null;
      pillFlipState.current = null;
      return;
    }

    if (pillFlipState.current) {
      Flip.from(pillFlipState.current, {
        duration: 0.34,
        ease: EASE.expo,
      });
      pillFlipState.current = null;
    }

    if (cardsFlipState.current && gridRef.current) {
      runFlipLayout(cardsFlipState.current, '.gallery-grid-card', {
        duration: 0.54,
        stagger: 0.025,
      });
      cardsFlipState.current = null;
    }
  }, [filter, reducedMotion]);

  const handleFilterChange = (nextFilter: GalleryCategory) => {
    if (nextFilter === filter) return;

    if (!reducedMotion) {
      if (filterBarRef.current) {
        const pill = filterBarRef.current.querySelector('.active-gal-pill');
        if (pill) {
          pillFlipState.current = Flip.getState(pill);
        }
      }
      if (gridRef.current) {
        const cards = gridRef.current.querySelectorAll('.gallery-grid-card');
        if (cards.length > 0) {
          cardsFlipState.current = Flip.getState(cards);
        }
      }
    }

    setFilter(nextFilter);
    setLightboxIdx(null);
  };

  return (
    <div className="bg-[#FFFFFF] dark:bg-[#060911] text-[#080808] dark:text-[#F4F6FB] transition-colors duration-300">
      <SEOHead routeKey="gallery" path={localizePath('/galerie', lang)} lang={lang} />

      <PageHero
        kicker={lang === 'fr' ? 'PORTFOLIO & GALERIE' : 'GALLERY'}
        titleLine1={lang === 'fr' ? 'DÉCOUVREZ L’EXPÉRIENCE' : 'EXPERIENCE IT'}
        titleLine2={lang === 'fr' ? 'AVANT DE LA VIVRE.' : 'BEFORE YOU LIVE IT.'}
        subtitle={
          lang === 'fr'
            ? 'Découvrez en photos nos espaces à Yaoundé et les moments forts de la communauté FIT IN.'
            : 'Explore our Yaoundé club and highlights from the FIT IN community in photos.'
        }
        image={MEDIA_ASSETS.facilities.lounge}
        imageAlt=""
      />

      <section className="py-10 sm:py-14 px-5 sm:px-8">
        <div className="mx-auto max-w-[1320px]">
          <div
            ref={filterBarRef}
            className="flex flex-wrap items-center gap-2 border-b border-[#080808]/10 dark:border-white/10 pb-6"
          >
            {GALLERY_CATEGORIES.map((cat) => {
              const active = filter === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => handleFilterChange(cat.key)}
                  aria-pressed={active}
                  className={`relative overflow-hidden rounded-full px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'text-white'
                      : 'bg-[#F2F2F4] dark:bg-[#141B2D] text-[#5E626E] dark:text-[#94A3B8] hover:text-[#080808] dark:hover:text-white'
                  }`}
                >
                  {active && (
                    <span
                      data-flip-id="gal-filter-pill"
                      aria-hidden="true"
                      className="active-gal-pill absolute inset-0 rounded-full bg-[#081B48] dark:bg-[#2463BF]"
                    />
                  )}
                  <span className="relative z-10">{cat.label[lang]}</span>
                </button>
              );
            })}
          </div>

          <div
            ref={gridRef}
            className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-start"
          >
            {visibleItems.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                data-flip-id={item.id}
                onClick={() => setLightboxIdx(idx)}
                className="gallery-grid-card secondary-media-card block w-full text-left overflow-hidden rounded-[24px] bg-[#F2F2F4] dark:bg-[#101625] border border-[#080808]/8 dark:border-white/10 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2463BF]"
              >
                <figure className="gallery-card-reveal">
                  <div className="overflow-hidden bg-[#081B48]">
                    <img
                      src={item.src}
                      alt={item.title[lang]}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className={`w-full object-cover ${
                        item.aspect === 'portrait' ? 'aspect-[4/5]' : 'aspect-[16/11]'
                      }`}
                    />
                  </div>
                  <figcaption className="media-hover-caption p-5 space-y-1.5">
                    <p className="text-[10px] font-mono uppercase tracking-wider text-[#2463BF] dark:text-[#7BB0FF]">
                      {item.categoryLabel[lang]}
                    </p>
                    <h3 className="text-base font-medium text-[#080808] dark:text-[#F4F6FB]">{item.title[lang]}</h3>
                    <p className="text-xs leading-relaxed text-[#5E626E] dark:text-[#94A3B8]">{item.caption[lang]}</p>
                  </figcaption>
                </figure>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 sm:px-8 pb-16">
        <div className="mx-auto max-w-[1320px] rounded-[28px] bg-[#F2F2F4] dark:bg-[#101625] border border-transparent dark:border-white/10 p-8 sm:p-12 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div>
            <AnimatedText mode="scroll-color">
              <h2 className="text-2xl sm:text-3xl font-light tracking-tight text-[#080808] dark:text-[#F4F6FB]">
                {lang === 'fr'
                  ? 'Envie de découvrir les lieux en vrai ?'
                  : 'Ready to tour the spaces in person?'}
              </h2>
            </AnimatedText>
            <p className="mt-1 text-xs sm:text-sm text-[#5E626E] dark:text-[#94A3B8]">
              {lang === 'fr'
                ? 'Planifiez une visite guidée avec notre équipe à Yaoundé.'
                : 'Schedule a guided walkthrough with our Yaoundé reception desk.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenBooking({ type: 'visite' })}
            className="shrink-0 rounded-full bg-[#081B48] dark:bg-[#2463BF] px-6 py-3.5 text-xs font-medium text-white hover:bg-[#2463BF] dark:hover:bg-[#3A7AE0] transition-colors cursor-pointer"
          >
            {lang === 'fr' ? 'Réserver une visite' : 'Book a Visit'}
          </button>
        </div>
      </section>

      <GalleryLightbox
        items={visibleItems}
        activeIndex={lightboxIdx}
        lang={lang}
        onChangeIndex={setLightboxIdx}
        onClose={() => setLightboxIdx(null)}
      />
    </div>
  );
};

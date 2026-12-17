import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { EASE } from '../animations/easings';
import { runFlipLayout } from '../animations/transitions';
import { localizePath } from '../config/routes';
import { GALLERY_CATEGORIES, GALLERY_ITEMS, GalleryCategory } from '../data/gallery';
import { BookingContext, Lang } from '../types';
import { SEOHead } from '../components/shared/SEOHead';
import { PageHero } from '../components/animations/PageHero';
import { useMotionContext } from '../components/animations/MotionProvider';
import { GalleryLightbox } from '../components/gallery/GalleryLightbox';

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
  const hasPlayedInitialRef = useRef(false);
  const { reducedMotion } = useMotionContext();

  const visibleItems =
    filter === 'all'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === filter);

  useEffect(() => {
    if (hasPlayedInitialRef.current) return;
    hasPlayedInitialRef.current = true;
    if (reducedMotion || !gridRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.gallery-grid-card',
        { y: 24, opacity: 0, scale: 0.98 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          stagger: 0.055,
          duration: 0.62,
          ease: EASE.outCrisp,
          clearProps: 'transform',
        },
      );
    }, gridRef);

    return () => ctx.revert();
  }, [reducedMotion]);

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
            ? 'Photographies officielles du club et aperçus visuels de nos espaces à Yaoundé. Les visuels d’illustration sont clairement distingués des prises de vue réelles.'
            : 'Official club photography and visual previews of our Yaoundé spaces. Illustrative visuals are transparently distinguished from authentic on-site photographs.'
        }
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
                className="gallery-grid-card group block w-full text-left overflow-hidden rounded-[24px] bg-[#F2F2F4] dark:bg-[#101625] border border-[#080808]/8 dark:border-white/10 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2463BF]"
              >
                <figure>
                  <div className="overflow-hidden bg-[#081B48]">
                    <img
                      src={item.src}
                      alt={item.title[lang]}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className={`w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 ${
                        item.aspect === 'tall'
                          ? 'aspect-[3/4.2]'
                          : item.aspect === 'portrait'
                            ? 'aspect-[4/4.8]'
                            : 'aspect-[16/11]'
                      }`}
                    />
                  </div>
                  <figcaption className="p-5 space-y-1.5 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-0.5">
                    <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-wider">
                      <span className="text-[#2463BF] dark:text-[#7BB0FF]">{item.categoryLabel[lang]}</span>
                      <span className="text-[#8A8D98] dark:text-[#7F8BA3]">
                        {item.isRealClubPhoto
                          ? lang === 'fr'
                            ? 'Photo officielle'
                            : 'Official photo'
                          : lang === 'fr'
                            ? 'Visuel d’illustration'
                            : 'Illustrative visual'}
                      </span>
                    </div>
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
            <h2 className="text-2xl sm:text-3xl font-light tracking-tight text-[#080808] dark:text-[#F4F6FB]">
              {lang === 'fr'
                ? 'Envie de découvrir les lieux en vrai ?'
                : 'Ready to tour the spaces in person?'}
            </h2>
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

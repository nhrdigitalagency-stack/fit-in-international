import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MM_QUERIES, SCROLL_DEFAULTS } from '../../animations/config';
import { EASE } from '../../animations/easings';
import { localizePath } from '../../config/routes';
import { GALLERY_ITEMS } from '../../data/gallery';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import { Lang } from '../../types';
import { AnimatedText } from '../animations/AnimatedText';

gsap.registerPlugin(ScrollTrigger);

interface GalleryPreviewSectionProps {
  lang: Lang;
}

export const GalleryPreviewSection: React.FC<GalleryPreviewSectionProps> = ({ lang }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const previewItems = GALLERY_ITEMS.slice(0, 4);
  const galleryRoute = localizePath('/galerie', lang);

  useScrollAnimation(sectionRef, (context) => {
    const cards = gsap.utils.toArray<HTMLElement>('.gal-prev-item', sectionRef.current ?? undefined);
    cards.forEach((card, index) => {
      const fromClip =
        index % 2 === 0 ? 'inset(8% 0% 8% 0%)' : 'inset(0% 8% 0% 8%)';
      gsap.fromTo(
        card,
        { clipPath: fromClip, opacity: 0.6, y: 18 },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          opacity: 1,
          y: 0,
          duration: 0.85,
          delay: (index % 2) * 0.1,
          ease: EASE.outCrisp,
          clearProps: 'transform,opacity,clipPath',
          scrollTrigger: {
            trigger: card,
            start: SCROLL_DEFAULTS.start,
            once: true,
          },
        },
      );
    });

    context.add(() => {
      const media = gsap.matchMedia();
      media.add(MM_QUERIES.desktopFine, () => {
        cards.forEach((card) => {
          const photo = card.querySelector('.gallery-photo');
          gsap.fromTo(photo, { yPercent: -3 }, {
            yPercent: 3,
            ease: 'none',
            scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true },
          });
        });
      });
      return () => media.revert();
    });
  });

  return (
    <section
      ref={sectionRef}
      className="bg-[#F2F2F4] dark:bg-[#0D1322] text-[#080808] dark:text-[#F4F6FB] py-16 sm:py-24 px-5 sm:px-8 transition-colors duration-300"
    >
      <div className="mx-auto max-w-[1320px]">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#8A8D98] dark:text-[#7F8BA3]">
              {lang === 'fr' ? 'GALERIE PHOTO' : 'GALLERY'}
            </p>
            <AnimatedText key={lang} mode="scroll-color" className="mt-2">
              <h2 className="text-4xl sm:text-5xl font-light tracking-[-0.03em] leading-[1.06] text-[#080808] dark:text-[#F4F6FB]">
                {lang === 'fr' ? 'L’atmosphère FIT IN,' : 'Inside FIT IN,'}{' '}
                <span className="text-[#17498C] dark:text-[#8CBAFF]">
                  {lang === 'fr' ? 'en images.' : 'Frame by Frame.'}
                </span>
              </h2>
            </AnimatedText>
          </div>

          <Link
            to={galleryRoute}
            className="group inline-flex items-center gap-2 rounded-full bg-[#080808] dark:bg-white px-6 py-3 text-xs font-medium text-white dark:text-[#081B48] hover:bg-[#081B48] dark:hover:bg-[#E2E8F0] transition-colors self-start md:self-auto"
          >
            <span>{lang === 'fr' ? 'Ouvrir la galerie' : 'View Full Gallery'}</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-12">
          {previewItems.map((item, idx) => {
            const spanClass =
              idx === 0
                ? 'md:col-span-5 aspect-[4/5]'
                : idx === 1
                  ? 'md:col-span-7 aspect-[16/10]'
                  : idx === 2
                    ? 'md:col-span-4 aspect-[4/4.5]'
                    : 'md:col-span-8 aspect-[16/9]';
            return (
              <Link
                key={item.id}
                to={galleryRoute}
                className={`gal-prev-item media-hover relative overflow-hidden rounded-[26px] bg-[#081B48] ${spanClass}`}
              >
                <div className="gallery-photo absolute -inset-y-[4%] inset-x-0">
                  <img
                    src={item.src}
                    alt={item.title[lang]}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="media-hover-image h-full w-full object-cover"
                  />
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080808]/80 via-transparent to-transparent"
                />
                <div className="media-hover-caption absolute inset-x-0 bottom-0 p-5 text-white flex items-end justify-between gap-3">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-white/75">
                      {item.categoryLabel[lang]}
                      {!item.isRealClubPhoto
                        ? lang === 'fr'
                          ? ' · Illustration'
                          : ' · Illustrative'
                        : ''}
                    </p>
                    <h3 className="mt-1 text-base font-medium">{item.title[lang]}</h3>
                  </div>
                  <ArrowRight className="media-hover-arrow mb-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};

import React, { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Plus } from 'lucide-react';
import { SCROLL_DEFAULTS } from '../../animations/config';
import { EASE } from '../../animations/easings';
import { FAQ_CATEGORIES, FAQ_ITEMS, FaqCategory } from '../../data/faq';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import { Lang } from '../../types';
import { AnimatedText } from '../animations/AnimatedText';
import { useMotionContext } from '../animations/MotionProvider';

gsap.registerPlugin(ScrollTrigger, Flip);

interface FAQAccordionProps {
  lang: Lang;
}

export const FAQAccordion: React.FC<FAQAccordionProps> = ({ lang }) => {
  const [activeCategory, setActiveCategory] = useState<'all' | FaqCategory>('all');
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);
  const sectionRef = useRef<HTMLElement>(null);
  const catFlipState = useRef<Flip.FlipState | null>(null);
  const { reducedMotion } = useMotionContext();

  useScrollAnimation(sectionRef, () => {
    gsap.fromTo(
      '.faq-anim',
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
    if (reducedMotion || !catFlipState.current) {
      catFlipState.current = null;
      return;
    }

    Flip.from(catFlipState.current, {
      duration: 0.34,
      ease: EASE.expo,
    });
    catFlipState.current = null;
  }, [activeCategory, reducedMotion]);

  const handleSelectCat = (key: 'all' | FaqCategory) => {
    if (key === activeCategory) return;
    if (!reducedMotion && sectionRef.current) {
      const pill = sectionRef.current.querySelector('.active-faq-pill');
      if (pill) {
        catFlipState.current = Flip.getState(pill);
      }
    }
    setActiveCategory(key);
  };

  const filtered =
    activeCategory === 'all'
      ? FAQ_ITEMS
      : FAQ_ITEMS.filter((item) => item.category === activeCategory);

  return (
    <section
      id="faq"
      ref={sectionRef}
      className="bg-[#F2F2F4] dark:bg-[#0D1322] text-[#080808] dark:text-[#F4F6FB] py-16 sm:py-24 px-5 sm:px-8 transition-colors duration-300"
    >
      <div className="mx-auto max-w-[1320px] grid gap-10 lg:grid-cols-12">
        <div className="faq-anim lg:col-span-5 space-y-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#8A8D98] dark:text-[#7F8BA3]">FAQ</p>
          <AnimatedText mode="mask">
            <h2 className="text-4xl sm:text-5xl font-light tracking-[-0.03em] leading-[1.06] text-[#080808] dark:text-[#F4F6FB]">
              {lang === 'fr' ? 'Questions fréquentes.' : 'Frequently Asked.'}
            </h2>
          </AnimatedText>
          <p className="text-sm leading-relaxed text-[#5E626E] dark:text-[#94A3B8] max-w-sm">
            {lang === 'fr'
              ? 'Réponses essentielles sur nos services, formules d’abonnement, réservations et la Clinique FIT IN.'
              : 'Key answers about our spaces, membership packages, tour bookings and the FIT IN Clinic.'}
          </p>

          <div className="flex flex-wrap gap-2 pt-2">
            {FAQ_CATEGORIES.map((cat) => {
              const active = activeCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => handleSelectCat(cat.key)}
                  className={`relative overflow-hidden rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'text-white'
                      : 'bg-white dark:bg-[#141B2D] text-[#5E626E] dark:text-[#94A3B8] hover:text-[#080808] dark:hover:text-white'
                  }`}
                >
                  {active && (
                    <span
                      data-flip-id="faq-cat-pill"
                      aria-hidden="true"
                      className="active-faq-pill absolute inset-0 rounded-full bg-[#080808] dark:bg-[#2463BF]"
                    />
                  )}
                  <span className="relative z-10">{cat.label[lang]}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="faq-anim lg:col-span-7 divide-y divide-[#080808]/10 dark:divide-white/12 border-t border-b border-[#080808]/10 dark:border-white/12">
          {filtered.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id} className="py-5">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${item.id}`}
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="group w-full flex items-start justify-between gap-4 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2463BF] rounded"
                >
                  <div className="flex items-baseline gap-4">
                    <span className="font-mono text-xs text-[#8A8D98] dark:text-[#7F8BA3]">{item.num}</span>
                    <span className="text-base sm:text-lg font-normal text-[#080808] dark:text-[#F4F6FB] group-hover:text-[#081B48] dark:group-hover:text-[#7BB0FF] transition-colors">
                      {item.question[lang]}
                    </span>
                  </div>
                  <span
                    aria-hidden="true"
                    className={`mt-1 shrink-0 text-[#080808] dark:text-[#F4F6FB] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      isOpen ? 'rotate-45' : 'rotate-0'
                    }`}
                  >
                    <Plus className="h-4 w-4" />
                  </span>
                </button>

                <div
                  id={`faq-panel-${item.id}`}
                  className={`grid transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isOpen ? 'grid-rows-[1fr] opacity-100 pt-3' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden pl-8 pr-6">
                    <p className="text-sm leading-relaxed text-[#5E626E] dark:text-[#CBD5E1]">{item.answer[lang]}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

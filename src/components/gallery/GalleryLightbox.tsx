import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { EASE } from '../../animations/easings';
import { animateModalIn } from '../../animations/transitions';
import { GalleryMediaItem } from '../../data/gallery';
import { trapDialogFocus } from '../../lib/a11y';
import { Lang } from '../../types';
import { useMotionContext } from '../animations/MotionProvider';

interface GalleryLightboxProps {
  items: GalleryMediaItem[];
  activeIndex: number | null;
  lang: Lang;
  onChangeIndex: (index: number) => void;
  onClose: () => void;
}

export const GalleryLightbox: React.FC<GalleryLightboxProps> = ({
  items,
  activeIndex,
  lang,
  onChangeIndex,
  onClose,
}) => {
  const touchStartX = useRef<number | null>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const mediaWrapRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);
  const { reducedMotion, lockScroll } = useMotionContext();

  useEffect(() => {
    const isOpen = activeIndex !== null;

    if (isOpen && !wasOpenRef.current) {
      lastFocusedRef.current = document.activeElement as HTMLElement | null;
      lockScroll(true);
      animateModalIn(backdropRef.current, mediaWrapRef.current);
      requestAnimationFrame(() => closeBtnRef.current?.focus());
    }

    wasOpenRef.current = isOpen;

    if (!isOpen) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'ArrowRight') {
        onChangeIndex((activeIndex + 1) % items.length);
        return;
      }
      if (e.key === 'ArrowLeft') {
        onChangeIndex((activeIndex - 1 + items.length) % items.length);
        return;
      }
      trapDialogFocus(backdropRef.current, e);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }, [activeIndex, items.length, lockScroll, onChangeIndex, onClose]);

  useEffect(() => {
    if (activeIndex === null) {
      lockScroll(false);
      lastFocusedRef.current?.focus?.();
      lastFocusedRef.current = null;
      return;
    }

    if (!reducedMotion && mediaWrapRef.current) {
      gsap.fromTo(
        mediaWrapRef.current,
        { opacity: 0.55, scale: 0.97 },
        { opacity: 1, scale: 1, duration: 0.34, ease: EASE.out, clearProps: 'transform' },
      );
    }
  }, [activeIndex, lockScroll, reducedMotion]);

  if (activeIndex === null || !items[activeIndex]) return null;
  const item = items[activeIndex];

  return (
    <div
      ref={backdropRef}
      role="dialog"
      aria-modal="true"
      aria-label={item.title[lang]}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchStartX.current;
        if (dx > 40) onChangeIndex((activeIndex - 1 + items.length) % items.length);
        if (dx < -40) onChangeIndex((activeIndex + 1) % items.length);
        touchStartX.current = null;
      }}
      className="fixed inset-0 z-50 flex flex-col justify-between bg-[#080808]/94 p-4 sm:p-8 text-white backdrop-blur-md"
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label={lang === 'fr' ? 'Fermer la visionneuse' : 'Close lightbox'}
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default"
      />
      <div className="relative z-10 flex items-center justify-between gap-4">
        <p className="font-mono text-xs text-white/70 tabular-nums">
          {String(activeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')} ·{' '}
          {item.categoryLabel[lang]}
        </p>
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label={lang === 'fr' ? 'Fermer la visionneuse' : 'Close lightbox'}
          className="rounded-full border border-white/25 p-2.5 text-white hover:bg-white/10 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div
        className="relative z-10 mx-auto flex max-h-[72vh] w-full max-w-5xl items-center justify-center my-auto"
      >
        <button
          type="button"
          onClick={() => onChangeIndex((activeIndex - 1 + items.length) % items.length)}
          aria-label={lang === 'fr' ? 'Média précédent' : 'Previous media'}
          className="hidden sm:flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/25 bg-black/40 text-white hover:bg-white hover:text-[#080808] transition-colors cursor-pointer mr-4"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <div ref={mediaWrapRef} className="flex justify-center">
          <img
            src={item.src}
            alt={item.title[lang]}
            referrerPolicy="no-referrer"
            className="max-h-[70vh] w-auto max-w-full rounded-2xl object-contain"
          />
        </div>

        <button
          type="button"
          onClick={() => onChangeIndex((activeIndex + 1) % items.length)}
          aria-label={lang === 'fr' ? 'Média suivant' : 'Next media'}
          className="hidden sm:flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/25 bg-black/40 text-white hover:bg-white hover:text-[#080808] transition-colors cursor-pointer ml-4"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <div className="relative z-10 mx-auto max-w-2xl text-center space-y-1">
        <h3 className="text-base font-medium">{item.title[lang]}</h3>
        <p className="text-xs text-white/75">{item.caption[lang]}</p>
      </div>
    </div>
  );
};

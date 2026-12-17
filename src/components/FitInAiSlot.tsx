import React, { useEffect, useRef } from 'react';
import { Sparkles, X } from 'lucide-react';
import { trapDialogFocus } from '../lib/a11y';
import { Lang } from '../types';

interface FitInAiSlotProps {
  isOpen: boolean;
  lang: Lang;
  onClose: () => void;
}

export const FitInAiSlot: React.FC<FitInAiSlotProps> = ({ isOpen, lang, onClose }) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    requestAnimationFrame(() => closeBtnRef.current?.focus());

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      trapDialogFocus(panelRef.current, e);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      lastFocusedRef.current?.focus?.();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="fitin-ai-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#080808]/75 p-4 backdrop-blur-sm"
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label={lang === 'fr' ? 'Fermer la fenêtre' : 'Close dialog'}
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default"
      />
      <div
        ref={panelRef}
        className="relative z-10 w-full max-w-lg rounded-[28px] bg-[#081B48] p-7 text-white shadow-2xl border border-white/15"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-white/90">
            <Sparkles className="h-3.5 w-3.5 text-[#7BB0FF]" aria-hidden="true" />
            <span>{lang === 'fr' ? 'MODULE FUTUR' : 'UPCOMING MODULE'}</span>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={lang === 'fr' ? 'Fermer' : 'Close'}
            className="rounded-full border border-white/20 p-2 text-white hover:bg-white/10 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <h2 id="fitin-ai-title" className="mt-4 text-2xl font-light tracking-tight">
          FIT IN AI
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-white/80">
          {lang === 'fr'
            ? 'Emplacement architectural prévu pour le futur assistant membre FIT IN (orientation vers nos univers Fitness, Wellness, Clinique et synchronisation CRM). Aucun module d’intelligence artificielle actif n’est encore connecté.'
            : 'Reserved architectural slot for the upcoming FIT IN member concierge (guidance across Fitness, Wellness, Clinic and CRM sync). No live AI model is currently connected.'}
        </p>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#081B48] hover:bg-white/90 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7BB0FF]"
        >
          {lang === 'fr' ? 'Fermer' : 'Close'}
        </button>
      </div>
    </div>
  );
};

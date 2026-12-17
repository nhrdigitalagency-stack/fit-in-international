import React, { useEffect, useRef, useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { localizePath } from '../../config/routes';
import { trapDialogFocus } from '../../lib/a11y';
import {
  ConsentPreferences,
  applyConsentToTrackers,
  getConsentPreferences,
  saveConsentPreferences,
  setConsentStatus,
} from '../../lib/analytics';
import { Lang } from '../../types';

interface CookieConsentProps {
  lang: Lang;
  preferencesOpen: boolean;
  onClosePreferences: () => void;
  onOpenPreferences: () => void;
}

export const CookieConsent: React.FC<CookieConsentProps> = ({
  lang,
  preferencesOpen,
  onClosePreferences,
  onOpenPreferences,
}) => {
  const [mounted, setMounted] = useState(false);
  const [prefs, setPrefs] = useState<ConsentPreferences>({
    status: 'pending',
    necessary: true,
    analytics: false,
    marketing: false,
  });
  const [draftAnalytics, setDraftAnalytics] = useState(false);
  const [draftMarketing, setDraftMarketing] = useState(false);

  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const current = getConsentPreferences();
    setPrefs(current);
    setDraftAnalytics(current.analytics);
    setDraftMarketing(current.marketing);
    setMounted(true);
    applyConsentToTrackers(current);
  }, []);

  useEffect(() => {
    if (!preferencesOpen) return;
    const current = getConsentPreferences();
    setDraftAnalytics(current.analytics);
    setDraftMarketing(current.marketing);

    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    requestAnimationFrame(() => closeBtnRef.current?.focus());

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClosePreferences();
        return;
      }
      trapDialogFocus(dialogRef.current, e);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      lastFocusedRef.current?.focus?.();
    };
  }, [preferencesOpen, onClosePreferences]);

  if (!mounted) return null;

  const handleQuickChoice = (choice: 'accepted' | 'declined') => {
    const updated = setConsentStatus(choice);
    setPrefs(updated);
    setDraftAnalytics(updated.analytics);
    setDraftMarketing(updated.marketing);
    onClosePreferences();
  };

  const handleSaveCustom = () => {
    const updated = saveConsentPreferences({
      analytics: draftAnalytics,
      marketing: draftMarketing,
    });
    setPrefs(updated);
    onClosePreferences();
  };

  return (
    <>
      {prefs.status === 'pending' && !preferencesOpen && (
        <aside
          role="region"
          aria-label={lang === 'fr' ? 'Préférences de confidentialité' : 'Privacy preferences'}
          className="fixed bottom-16 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-20 sm:max-w-sm z-40 rounded-2xl border border-[#080808]/12 dark:border-white/15 bg-white/95 dark:bg-[#0E1424]/95 p-4 text-xs text-[#363942] dark:text-[#E2E8F0] shadow-xl backdrop-blur-md"
        >
          <p className="leading-relaxed">
            {lang === 'fr'
              ? 'Ce site utilise le stockage nécessaire au thème et à votre navigation. Avec votre accord, la mesure d’audience et la publicité peuvent être activées séparément.'
              : 'This site uses essential storage for theme and navigation. With your permission, audience analytics and advertising trackers can be enabled separately.'}{' '}
            <Link
              to={localizePath('/confidentialite', lang)}
              className="underline text-[#081B48] dark:text-[#7BB0FF] hover:opacity-80"
            >
              {lang === 'fr' ? 'Politique de confidentialité' : 'Privacy policy'}
            </Link>
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleQuickChoice('declined')}
              className="flex-1 min-w-[90px] rounded-full border border-[#080808]/15 dark:border-white/25 bg-transparent dark:bg-white/5 px-3 py-2 text-[11px] font-medium text-[#080808] dark:text-white hover:bg-[#F2F2F4] dark:hover:bg-white/15 transition-colors cursor-pointer"
            >
              {lang === 'fr' ? 'Tout refuser' : 'Decline all'}
            </button>
            <button
              type="button"
              onClick={onOpenPreferences}
              className="inline-flex items-center justify-center gap-1 rounded-full border border-[#080808]/15 dark:border-white/25 bg-transparent dark:bg-white/5 px-3 py-2 text-[11px] font-medium text-[#080808] dark:text-white hover:bg-[#F2F2F4] dark:hover:bg-white/15 transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
              <span>{lang === 'fr' ? 'Personnaliser' : 'Customize'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickChoice('accepted')}
              className="flex-1 min-w-[90px] rounded-full bg-[#081B48] dark:bg-[#2463BF] px-3 py-2 text-[11px] font-medium text-white hover:bg-[#2463BF] dark:hover:bg-[#3A7AE0] transition-colors cursor-pointer"
            >
              {lang === 'fr' ? 'Tout accepter' : 'Accept all'}
            </button>
          </div>
        </aside>
      )}

      {preferencesOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-prefs-title"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#080808]/70 sm:p-4 backdrop-blur-sm"
        >
          <button
            type="button"
            tabIndex={-1}
            aria-label={lang === 'fr' ? 'Fermer les préférences' : 'Close preferences'}
            onClick={onClosePreferences}
            className="absolute inset-0 h-full w-full cursor-default"
          />
          <div
            ref={dialogRef}
            className="relative z-10 w-full sm:max-w-lg rounded-t-[26px] sm:rounded-[26px] bg-white dark:bg-[#101625] p-6 sm:p-7 text-[#080808] dark:text-[#F4F6FB] border border-transparent dark:border-white/12 shadow-2xl space-y-5"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#080808]/10 dark:border-white/10 pb-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#2463BF] dark:text-[#7BB0FF]">
                  {lang === 'fr' ? 'CONFIDENTIALITÉ & COOKIES' : 'PRIVACY & COOKIES'}
                </p>
                <h2 id="cookie-prefs-title" className="mt-1 text-xl font-medium">
                  {lang === 'fr' ? 'Préférences de confidentialité' : 'Privacy Preferences'}
                </h2>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClosePreferences}
                aria-label={lang === 'fr' ? 'Fermer' : 'Close'}
                className="rounded-full border border-[#080808]/15 dark:border-white/20 p-2 hover:bg-[#F2F2F4] dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="rounded-xl bg-[#F2F2F4] dark:bg-[#182035] p-3.5 flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium text-[#080808] dark:text-[#F4F6FB]">
                    {lang === 'fr' ? 'Cookies nécessaires' : 'Necessary Cookies'}
                  </p>
                  <p className="mt-1 text-[#5E626E] dark:text-[#94A3B8]">
                    {lang === 'fr'
                      ? 'Indispensables pour mémoriser votre thème clair/sombre et vos choix de confidentialité.'
                      : 'Essential to remember your light/dark theme and privacy preferences.'}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-[#081B48]/10 dark:bg-white/10 px-2.5 py-1 font-mono text-[10px] uppercase text-[#081B48] dark:text-[#7BB0FF]">
                  {lang === 'fr' ? 'Toujours actif' : 'Always active'}
                </span>
              </div>

              <div className="rounded-xl border border-[#080808]/10 dark:border-white/12 p-3.5 flex items-start justify-between gap-3">
                <label htmlFor="consent-analytics" className="cursor-pointer flex-1">
                  <span className="block font-medium text-[#080808] dark:text-[#F4F6FB]">
                    {lang === 'fr' ? 'Mesure d’audience' : 'Audience Analytics'}
                  </span>
                  <span className="mt-1 block text-[#5E626E] dark:text-[#94A3B8]">
                    {lang === 'fr'
                      ? 'Statistiques anonymisées de fréquentation (sans données personnelles ni données de santé).'
                      : 'Anonymized traffic statistics (zero personal or clinical data transmitted).'}
                  </span>
                </label>
                <input
                  id="consent-analytics"
                  type="checkbox"
                  checked={draftAnalytics}
                  onChange={(e) => setDraftAnalytics(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[#081B48] dark:accent-[#2463BF] cursor-pointer"
                />
              </div>

              <div className="rounded-xl border border-[#080808]/10 dark:border-white/12 p-3.5 flex items-start justify-between gap-3">
                <label htmlFor="consent-marketing" className="cursor-pointer flex-1">
                  <span className="block font-medium text-[#080808] dark:text-[#F4F6FB]">
                    {lang === 'fr' ? 'Publicité & attribution' : 'Advertising & Attribution'}
                  </span>
                  <span className="mt-1 block text-[#5E626E] dark:text-[#94A3B8]">
                    {lang === 'fr'
                      ? 'Mesure des campagnes publicitaires (désactivée automatiquement pour toute interaction liée à la Clinique).'
                      : 'Campaign attribution measurement (automatically suppressed on any Clinic-related interaction).'}
                  </span>
                </label>
                <input
                  id="consent-marketing"
                  type="checkbox"
                  checked={draftMarketing}
                  onChange={(e) => setDraftMarketing(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[#081B48] dark:accent-[#2463BF] cursor-pointer"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-[#080808]/10 dark:border-white/10">
              <button
                type="button"
                onClick={() => handleQuickChoice('declined')}
                className="rounded-full border border-[#080808]/15 dark:border-white/20 px-4 py-2 text-xs font-medium hover:bg-[#F2F2F4] dark:hover:bg-white/10 cursor-pointer"
              >
                {lang === 'fr' ? 'Tout refuser' : 'Decline all'}
              </button>
              <button
                type="button"
                onClick={handleSaveCustom}
                className="rounded-full bg-[#080808] dark:bg-[#1E293B] px-4 py-2 text-xs font-medium text-white hover:bg-[#081B48] cursor-pointer"
              >
                {lang === 'fr' ? 'Enregistrer mes choix' : 'Save preferences'}
              </button>
              <button
                type="button"
                onClick={() => handleQuickChoice('accepted')}
                className="rounded-full bg-[#081B48] dark:bg-[#2463BF] px-4 py-2 text-xs font-medium text-white hover:bg-[#2463BF] dark:hover:bg-[#3A7AE0] cursor-pointer"
              >
                {lang === 'fr' ? 'Tout accepter' : 'Accept all'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

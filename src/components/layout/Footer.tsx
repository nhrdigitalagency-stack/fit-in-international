import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Link } from 'react-router-dom';
import { SCROLL_DEFAULTS } from '../../animations/config';
import { EASE } from '../../animations/easings';
import { createHairlineDraw } from '../../animations/scroll';
import { FEATURES } from '../../config/features';
import { localizePath } from '../../config/routes';
import { CONTACT_INFO } from '../../data/contact';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import { Lang, Theme } from '../../types';
import { FitInLogo } from '../FitInLogo';

gsap.registerPlugin(ScrollTrigger);

interface FooterProps {
  lang: Lang;
  theme: Theme;
  onOpenAiSlot: () => void;
  onOpenCookiePreferences: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  lang,
  onOpenAiSlot,
  onOpenCookiePreferences,
}) => {
  const year = 2026;
  const footerRef = useRef<HTMLElement>(null);

  useScrollAnimation(footerRef, () => {
    gsap.fromTo(
      '.footer-col-anim',
      { y: 18, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        stagger: 0.06,
        duration: 0.6,
        ease: EASE.out,
        clearProps: 'transform',
        scrollTrigger: {
          trigger: footerRef.current,
          start: SCROLL_DEFAULTS.startEarly,
          once: true,
        },
      },
    );

    createHairlineDraw('.footer-hairline', footerRef.current as HTMLElement, 0.12);

    gsap.fromTo(
      '.footer-wordmark',
      { yPercent: 105, opacity: 0 },
      {
        yPercent: 0,
        opacity: 1,
        duration: 0.9,
        ease: EASE.outCrisp,
        clearProps: 'transform',
        scrollTrigger: {
          trigger: '.footer-wordmark-wrap',
          start: 'top 95%',
          once: true,
        },
      },
    );
  });

  return (
    <footer
      ref={footerRef}
      className="bg-[#FFFFFF] dark:bg-[#060911] text-[#080808] dark:text-[#F4F6FB] border-t border-[#080808]/8 dark:border-white/10 px-5 sm:px-8 pt-14 pb-8 transition-colors duration-300"
    >
      <div className="mx-auto max-w-[1320px]">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12 pb-12">
          <div className="footer-col-anim lg:col-span-4 space-y-4">
            <Link to={localizePath('/', lang)} aria-label="FIT IN International" className="inline-flex">
              <FitInLogo size="sm" tone="auto" showSlogan />
            </Link>
            <p className="max-w-xs text-xs leading-relaxed text-[#5E626E] dark:text-[#94A3B8]">
              {lang === 'fr'
                ? 'Destination privée réunissant fitness, bien-être thermal, clinique et espaces de convivialité à Yaoundé.'
                : 'Private destination uniting fitness, thermal wellness, clinical care and business lounge spaces in Yaoundé.'}
            </p>
          </div>

          <div className="footer-col-anim lg:col-span-2 space-y-2.5 text-xs">
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#8A8D98] dark:text-[#7F8BA3]">
              {lang === 'fr' ? 'NAVIGATION' : 'EXPLORE'}
            </p>
            <ul className="space-y-2 text-[#080808] dark:text-[#E2E8F0]">
              <li>
                <Link to={localizePath('/', lang)} className="hover:text-[#2463BF] dark:hover:text-[#7BB0FF] transition-colors">
                  {lang === 'fr' ? 'Accueil' : 'Home'}
                </Link>
              </li>
              <li>
                <Link to={localizePath('/a-propos', lang)} className="hover:text-[#2463BF] dark:hover:text-[#7BB0FF] transition-colors">
                  {lang === 'fr' ? 'À propos' : 'About'}
                </Link>
              </li>
              <li>
                <Link to={localizePath('/galerie', lang)} className="hover:text-[#2463BF] dark:hover:text-[#7BB0FF] transition-colors">
                  {lang === 'fr' ? 'Galerie' : 'Gallery'}
                </Link>
              </li>
              <li>
                <Link to={localizePath('/evenements', lang)} className="hover:text-[#2463BF] dark:hover:text-[#7BB0FF] transition-colors">
                  {lang === 'fr' ? 'Événements' : 'Events'}
                </Link>
              </li>
              <li>
                <Link to={localizePath('/#schedule', lang)} className="hover:text-[#2463BF] dark:hover:text-[#7BB0FF] transition-colors">
                  {lang === 'fr' ? 'Planning' : 'Schedule'}
                </Link>
              </li>
              <li>
                <Link to={localizePath('/#membership', lang)} className="hover:text-[#2463BF] dark:hover:text-[#7BB0FF] transition-colors">
                  {lang === 'fr' ? 'Abonnements' : 'Memberships'}
                </Link>
              </li>
              <li>
                <Link to={localizePath('/#faq', lang)} className="hover:text-[#2463BF] dark:hover:text-[#7BB0FF] transition-colors">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          <div className="footer-col-anim lg:col-span-3 space-y-2.5 text-xs">
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#8A8D98] dark:text-[#7F8BA3]">
              {lang === 'fr' ? 'UNIVERS SERVICES' : 'SERVICES'}
            </p>
            <ul className="space-y-2 text-[#080808] dark:text-[#E2E8F0]">
              <li>
                <Link to={localizePath('/services#fitness', lang)} className="hover:text-[#2463BF] dark:hover:text-[#7BB0FF] transition-colors">
                  01 — Fitness &amp; Musculation
                </Link>
              </li>
              <li>
                <Link to={localizePath('/services#wellness', lang)} className="hover:text-[#2463BF] dark:hover:text-[#7BB0FF] transition-colors">
                  02 — Wellness (Sauna &amp; Hammam)
                </Link>
              </li>
              <li>
                <Link to={localizePath('/services#clinique', lang)} className="hover:text-[#2463BF] dark:hover:text-[#7BB0FF] transition-colors">
                  03 — {lang === 'fr' ? 'Clinique FIT IN' : 'FIT IN Clinic'}
                </Link>
              </li>
              <li>
                <Link to={localizePath('/services#coffee-shop', lang)} className="hover:text-[#2463BF] dark:hover:text-[#7BB0FF] transition-colors">
                  04 — Coffee Shop &amp; Lobby
                </Link>
              </li>
              <li>
                <Link to={localizePath('/services#salle-de-reunion', lang)} className="hover:text-[#2463BF] dark:hover:text-[#7BB0FF] transition-colors">
                  05 — {lang === 'fr' ? 'Salle de réunion' : 'Meeting Room'}
                </Link>
              </li>
            </ul>
          </div>

          <div className="footer-col-anim lg:col-span-3 space-y-2.5 text-xs">
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#8A8D98] dark:text-[#7F8BA3]">
              {lang === 'fr' ? 'CONTACT & RÉSEAUX' : 'CONTACT & SOCIAL'}
            </p>
            <p className="text-[#080808] dark:text-[#E2E8F0]">{CONTACT_INFO.location[lang]}</p>
            <p>
              <a
                href={CONTACT_INFO.phoneHref}
                className="text-[#080808] dark:text-[#E2E8F0] hover:text-[#2463BF] dark:hover:text-[#7BB0FF] transition-colors"
              >
                {CONTACT_INFO.phoneDisplay}
              </a>
            </p>
            <div className="flex flex-wrap gap-4 pt-1 text-[#5E626E] dark:text-[#94A3B8]">
              {CONTACT_INFO.socials.map((soc) => (
                <a
                  key={soc.label}
                  href={soc.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#081B48] dark:hover:text-white transition-colors"
                >
                  {soc.label}
                </a>
              ))}
              <a
                href={CONTACT_INFO.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#081B48] dark:hover:text-white transition-colors"
              >
                WhatsApp
              </a>
            </div>
          </div>
        </div>

        <div aria-hidden="true" className="footer-hairline h-px w-full bg-[#080808]/10 dark:bg-white/12" />

        <div className="footer-wordmark-wrap py-8 border-b border-[#080808]/8 dark:border-white/10 overflow-hidden">
          <p
            className="footer-wordmark font-light uppercase tracking-[-0.04em] leading-none text-[#081B48]/90 dark:text-white/85 select-none"
            style={{ fontSize: 'clamp(1.65rem, 5.8vw, 5.1rem)' }}
          >
            FIT IN INTERNATIONAL
          </p>
        </div>

        <div className="pt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-[11px] text-[#8A8D98] dark:text-[#7F8BA3]">
          <p>
            © {year} FIT IN International · {CONTACT_INFO.location[lang]}
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link to={localizePath('/confidentialite', lang)} className="hover:text-[#080808] dark:hover:text-white transition-colors">
              {lang === 'fr' ? 'Politique de confidentialité' : 'Privacy Policy'}
            </Link>
            <Link to={localizePath('/mentions-legales', lang)} className="hover:text-[#080808] dark:hover:text-white transition-colors">
              {lang === 'fr' ? 'Mentions légales' : 'Legal Notice'}
            </Link>
            <Link to={localizePath('/contact', lang)} className="hover:text-[#080808] dark:hover:text-white transition-colors">
              Contact
            </Link>
            <button
              type="button"
              onClick={onOpenCookiePreferences}
              className="hover:text-[#080808] dark:hover:text-white transition-colors cursor-pointer"
            >
              {lang === 'fr' ? 'Préférences de confidentialité' : 'Privacy Preferences'}
            </button>
            {FEATURES.aiConciergeEnabled && (
              <button
                type="button"
                onClick={onOpenAiSlot}
                className="font-mono text-[#2463BF] dark:text-[#7BB0FF] hover:text-[#081B48] dark:hover:text-white transition-colors cursor-pointer"
              >
                FIT IN AI
              </button>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
};

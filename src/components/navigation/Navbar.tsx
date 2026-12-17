import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Moon, Sun } from 'lucide-react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { EASE } from '../../animations/easings';
import { localizePath, normalizePathname, switchLanguageUrl } from '../../config/routes';
import { Lang, Theme } from '../../types';
import { useMotionContext } from '../animations/MotionProvider';
import { MagneticButton } from '../animations/MagneticButton';
import { FitInLogo } from '../FitInLogo';
import { MobileMenu } from './MobileMenu';

interface NavbarProps {
  lang: Lang;
  theme: Theme;
  onChangeLang: (lang: Lang) => void;
  onToggleTheme: () => void;
  onBecomeMember: () => void;
}

const DARK_HERO_ROUTES = new Set([
  '/',
  '/a-propos',
  '/services',
  '/galerie',
  '/evenements',
  '/contact',
  '/en/',
  '/en/about',
  '/en/services',
  '/en/gallery',
  '/en/events',
  '/en/contact',
]);

export const Navbar: React.FC<NavbarProps> = ({
  lang,
  theme,
  onChangeLang,
  onToggleTheme,
  onBecomeMember,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const headerRef = useRef<HTMLElement>(null);
  const hamburgerBtnRef = useRef<HTMLButtonElement>(null);
  const hasAnimatedHeaderRef = useRef(false);
  const { reducedMotion } = useMotionContext();

  const hasDarkHero = DARK_HERO_ROUTES.has(normalizePathname(location.pathname));

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [location.pathname]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (hasAnimatedHeaderRef.current || reducedMotion || !headerRef.current) return;
    hasAnimatedHeaderRef.current = true;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.nav-intro-item',
        { opacity: 0 },
        {
          opacity: 1,
          stagger: 0.035,
          duration: 0.5,
          delay: 0.05,
          ease: EASE.out,
          clearProps: 'opacity',
        },
      );
    }, headerRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const useLightText = hasDarkHero && !scrolled;
  const logoTone: 'light' | 'dark' | 'auto' = useLightText ? 'light' : 'auto';

  const links =
    lang === 'fr'
      ? [
          { to: '/', label: 'Accueil', end: true },
          { to: '/a-propos', label: 'À propos', end: false },
          { to: '/services', label: 'Services', end: false },
          { to: '/galerie', label: 'Galerie', end: false },
          { to: '/evenements', label: 'Événements', end: false },
          { to: '/contact', label: 'Contact', end: false },
        ]
      : [
          { to: '/en/', label: 'Home', end: true },
          { to: '/en/about', label: 'About', end: false },
          { to: '/en/services', label: 'Services', end: false },
          { to: '/en/gallery', label: 'Gallery', end: false },
          { to: '/en/events', label: 'Events', end: false },
          { to: '/en/contact', label: 'Contact', end: false },
        ];

  const themeLabel =
    theme === 'dark'
      ? lang === 'fr'
        ? 'Activer le thème clair'
        : 'Switch to light theme'
      : lang === 'fr'
        ? 'Activer le thème sombre'
        : 'Switch to dark theme';

  const handleSelectLanguage = (code: Lang) => {
    if (code === lang) return;
    onChangeLang(code);
    const targetUrl = switchLanguageUrl(
      location.pathname,
      location.search,
      location.hash,
      code,
    );
    navigate(targetUrl);
  };

  const handleCloseMobileMenu = useCallback(() => {
    setMobileOpen(false);
    requestAnimationFrame(() => hamburgerBtnRef.current?.focus());
  }, []);

  return (
    <>
      <header
        ref={headerRef}
        className={`fixed top-0 inset-x-0 z-40 transition-[background-color,color,padding,border-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          useLightText
            ? 'bg-transparent text-white py-4 sm:py-6'
            : 'bg-white/95 dark:bg-[#0A0F1C]/95 text-[#080808] dark:text-[#F4F6FB] border-b border-[#080808]/8 dark:border-white/10 py-3.5 sm:py-4 backdrop-blur-md'
        }`}
      >
        <div className="mx-auto max-w-[1380px] flex items-center justify-between gap-2 sm:gap-4 xl:gap-6 px-4 sm:px-6 xl:px-8">
          <NavLink
            to={localizePath('/', lang)}
            aria-label="FIT IN International"
            className="nav-intro-item shrink-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2463BF]"
          >
            <FitInLogo size="sm" tone={logoTone} />
          </NavLink>

          <nav
            aria-label={lang === 'fr' ? 'Navigation principale' : 'Primary navigation'}
            className="hidden lg:flex items-center gap-4 xl:gap-7 text-[13px] font-normal tracking-tight"
          >
            {links.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `nav-intro-item group relative py-1 whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2463BF] rounded ${
                    useLightText
                      ? isActive
                        ? 'text-white font-medium'
                        : 'text-white/75 hover:text-white'
                      : isActive
                        ? 'text-[#080808] dark:text-white font-medium'
                        : 'text-[#5E626E] dark:text-[#94A3B8] hover:text-[#080808] dark:hover:text-white'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    <span
                      aria-hidden="true"
                      className={`absolute bottom-0 left-0 right-0 h-[1.5px] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] origin-left ${
                        useLightText ? 'bg-white' : 'bg-[#081B48] dark:bg-[#7BB0FF]'
                      } ${isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`}
                    />
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="nav-intro-item flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={themeLabel}
              aria-pressed={theme === 'dark'}
              title={themeLabel}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2463BF] ${
                useLightText
                  ? 'border border-white/25 bg-white/10 text-white hover:bg-white/20'
                  : 'border border-[#080808]/12 dark:border-white/15 bg-[#F2F2F4] dark:bg-[#141B2D] text-[#080808] dark:text-[#F4F6FB] hover:bg-[#080808]/8 dark:hover:bg-white/10'
              }`}
            >
              {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>

            <div
              role="group"
              aria-label={lang === 'fr' ? 'Sélecteur de langue' : 'Language selector'}
              className={`inline-flex items-center rounded-full p-0.5 text-[11px] transition-colors ${
                useLightText
                  ? 'border border-white/25 bg-white/10'
                  : 'border border-[#080808]/12 dark:border-white/15 bg-[#F2F2F4] dark:bg-[#141B2D]'
              }`}
            >
              {(['fr', 'en'] as Lang[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => handleSelectLanguage(code)}
                  aria-pressed={lang === code}
                  className={`rounded-full px-2 sm:px-2.5 py-1 font-mono uppercase transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
                    lang === code
                      ? useLightText
                        ? 'bg-white text-[#081B48] font-semibold'
                        : 'bg-[#080808] dark:bg-[#2463BF] text-white font-semibold'
                      : useLightText
                        ? 'text-white/80 hover:text-white'
                        : 'text-[#5E626E] dark:text-[#94A3B8] hover:text-[#080808] dark:hover:text-white'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>

            <MagneticButton className="hidden lg:inline-block" strength={5}>
              <button
                type="button"
                onClick={onBecomeMember}
                className={`inline-flex items-center justify-center rounded-full px-4 xl:px-5 py-2.5 text-xs font-medium transition-colors duration-200 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2463BF] ${
                  useLightText
                    ? 'bg-white text-[#081B48] hover:bg-white/95'
                    : 'bg-[#081B48] dark:bg-[#2463BF] text-white hover:bg-[#2463BF] dark:hover:bg-[#3A7AE0]'
                }`}
              >
                {lang === 'fr' ? 'Devenir membre' : 'Join Now'}
              </button>
            </MagneticButton>

            <button
              ref={hamburgerBtnRef}
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={
                mobileOpen
                  ? lang === 'fr'
                    ? 'Fermer le menu'
                    : 'Close menu'
                  : lang === 'fr'
                    ? 'Ouvrir le menu'
                    : 'Open menu'
              }
              aria-expanded={mobileOpen}
              className={`inline-flex lg:hidden h-9 w-9 sm:h-10 sm:w-10 flex-col items-center justify-center gap-1.5 rounded-full transition-colors cursor-pointer shrink-0 ${
                useLightText
                  ? 'border border-white/25 bg-white/10 text-white hover:bg-white/20'
                  : 'border border-[#080808]/15 dark:border-white/15 bg-[#F2F2F4] dark:bg-[#141B2D] text-[#080808] dark:text-[#F4F6FB] hover:bg-[#080808]/5 dark:hover:bg-white/10'
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-[1.5px] w-4 bg-current transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  mobileOpen ? 'translate-y-[3.5px] rotate-45' : ''
                }`}
              />
              <span
                aria-hidden="true"
                className={`h-[1.5px] w-4 bg-current transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  mobileOpen ? '-translate-y-[3.5px] -rotate-45' : ''
                }`}
              />
            </button>
          </div>
        </div>
      </header>

      <MobileMenu
        isOpen={mobileOpen}
        lang={lang}
        theme={theme}
        onToggleTheme={onToggleTheme}
        onClose={handleCloseMobileMenu}
        onBecomeMember={onBecomeMember}
      />
    </>
  );
};

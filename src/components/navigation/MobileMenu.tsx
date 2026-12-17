import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Moon, Sun, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { EASE } from '../../animations/easings';
import { localizePath } from '../../config/routes';
import { trapDialogFocus } from '../../lib/a11y';
import { Lang, Theme } from '../../types';
import { useMotionContext } from '../animations/MotionProvider';
import { FitInLogo } from '../FitInLogo';

interface MobileMenuProps {
  isOpen: boolean;
  lang: Lang;
  theme: Theme;
  onToggleTheme: () => void;
  onClose: () => void;
  onBecomeMember: () => void;
}

export const MobileMenu: React.FC<MobileMenuProps> = ({
  isOpen,
  lang,
  theme,
  onToggleTheme,
  onClose,
  onBecomeMember,
}) => {
  const overlayRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const { reducedMotion, lockScroll } = useMotionContext();

  useEffect(() => {
    if (!isOpen) return;

    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    lockScroll(true);
    requestAnimationFrame(() => closeBtnRef.current?.focus());

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      trapDialogFocus(overlayRef.current, e);
    };
    window.addEventListener('keydown', onKeyDown);

    let ctx: gsap.Context | null = null;
    if (!reducedMotion && overlayRef.current) {
      ctx = gsap.context(() => {
        gsap.fromTo(
          overlayRef.current,
          { clipPath: 'inset(0% 0% 100% 0%)', opacity: 0.85 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            opacity: 1,
            duration: 0.48,
            ease: EASE.expo,
            clearProps: 'clipPath',
          },
        );
        gsap.fromTo(
          '.mobile-nav-item',
          { y: 26, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            stagger: 0.045,
            duration: 0.45,
            ease: EASE.outCrisp,
            delay: 0.14,
            clearProps: 'transform',
          },
        );
      }, overlayRef);
    }

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      ctx?.revert();
      lockScroll(false);
      lastFocusedRef.current?.focus?.();
    };
  }, [isOpen, lockScroll, onClose, reducedMotion]);

  if (!isOpen) return null;

  const navItems =
    lang === 'fr'
      ? [
          { to: '/', label: 'Accueil', num: '01', end: true },
          { to: '/a-propos', label: 'À propos', num: '02', end: false },
          { to: '/services', label: 'Services', num: '03', end: false },
          { to: '/galerie', label: 'Galerie', num: '04', end: false },
          { to: '/evenements', label: 'Événements', num: '05', end: false },
          { to: '/contact', label: 'Contact', num: '06', end: false },
        ]
      : [
          { to: '/en/', label: 'Home', num: '01', end: true },
          { to: '/en/about', label: 'About', num: '02', end: false },
          { to: '/en/services', label: 'Services', num: '03', end: false },
          { to: '/en/gallery', label: 'Gallery', num: '04', end: false },
          { to: '/en/events', label: 'Events', num: '05', end: false },
          { to: '/en/contact', label: 'Contact', num: '06', end: false },
        ];

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'fr' ? 'Menu mobile' : 'Mobile menu'}
      className="fixed inset-0 z-50 flex flex-col justify-between bg-[#081B48] text-white px-6 py-6 lg:hidden overflow-y-auto"
    >
      <div className="flex items-center justify-between">
        <NavLink to={localizePath('/', lang)} onClick={onClose} aria-label="FIT IN International">
          <FitInLogo size="sm" tone="light" />
        </NavLink>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              theme === 'dark'
                ? lang === 'fr'
                  ? 'Activer le thème clair'
                  : 'Switch to light theme'
                : lang === 'fr'
                  ? 'Activer le thème sombre'
                  : 'Switch to dark theme'
            }
            aria-pressed={theme === 'dark'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 text-white hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={lang === 'fr' ? 'Fermer le menu' : 'Close menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 text-white hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      <nav className="my-auto flex flex-col gap-3" aria-label={lang === 'fr' ? 'Navigation mobile' : 'Mobile navigation'}>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onClose}
            className={({ isActive }) =>
              `mobile-nav-item group flex items-baseline gap-4 border-b border-white/10 py-3 transition-colors ${
                isActive ? 'text-white' : 'text-white/65 hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span className="font-mono text-xs text-[#7BB0FF]">{item.num}</span>
                <span className="text-2xl sm:text-4xl font-light tracking-[-0.03em]">
                  {item.label}
                </span>
                {isActive && (
                  <span className="ml-auto font-mono text-[10px] uppercase tracking-widest text-white/75">
                    {lang === 'fr' ? 'Actif' : 'Active'}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mobile-nav-item pt-4">
        <button
          type="button"
          onClick={() => {
            onClose();
            onBecomeMember();
          }}
          className="w-full rounded-full bg-white py-4 text-sm font-medium text-[#081B48] hover:bg-white/90 transition-colors cursor-pointer"
        >
          {lang === 'fr' ? 'Devenir membre' : 'Join Now'}
        </button>
      </div>
    </div>
  );
};

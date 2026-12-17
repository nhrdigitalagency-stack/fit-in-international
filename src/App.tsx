import React, { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { FEATURES } from './config/features';
import { detectLangFromPathname } from './config/routes';
import { trackEvent } from './lib/analytics';
import { purgeLegacyPiiStorage } from './lib/crm';
import { BookingContext, Lang, Theme } from './types';
import { Navbar } from './components/navigation/Navbar';
import { Footer } from './components/layout/Footer';
import { MotionProvider } from './components/animations/MotionProvider';
import { ScrollManager } from './components/animations/ScrollManager';
import { ScrollProgress } from './components/animations/ScrollProgress';
import { PageTransition } from './components/animations/PageTransition';
import { BookingModal } from './components/booking/BookingModal';
import { WhatsAppButton } from './components/ui/WhatsAppButton';
import { FitInAiSlot } from './components/FitInAiSlot';
import { CookieConsent } from './components/shared/CookieConsent';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ServicesPage } from './pages/ServicesPage';
import { GalleryPage } from './pages/GalleryPage';
import { EventsPage } from './pages/EventsPage';
import { ContactPage } from './pages/ContactPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { LegalPage } from './pages/LegalPage';
import { NotFoundPage } from './pages/NotFoundPage';

const THEME_STORAGE_KEY = 'fitin_theme_v1';

const AnalyticsRouteObserver: React.FC<{ lang: Lang }> = ({ lang }) => {
  const location = useLocation();

  useEffect(() => {
    trackEvent('page_view', {
      page_path: location.pathname,
      language: lang,
    });
  }, [location.pathname, lang]);

  return null;
};

export const AppShell: React.FC = () => {
  const location = useLocation();
  const urlLang: Lang = detectLangFromPathname(location.pathname);

  const [theme, setTheme] = useState<Theme>('light');
  const [bookingContext, setBookingContext] = useState<BookingContext | null>(null);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [aiSlotOpen, setAiSlotOpen] = useState(false);
  const [cookiePrefsOpen, setCookiePrefsOpen] = useState(false);

  // Sync theme after hydration and purge any legacy PII localStorage entries
  useEffect(() => {
    purgeLegacyPiiStorage();
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') {
        setTheme(saved);
      } else if (
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches
      ) {
        setTheme('dark');
      }
    } catch {
      // Ignore storage error
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = urlLang;
  }, [urlLang]);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const handleChangeLang = (next: Lang) => {
    trackEvent('language_change', { language: next });
  };

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Ignore storage error
      }
      return next;
    });
  };

  const openBooking = (ctx: BookingContext) => {
    setBookingContext(ctx);
    setBookingOpen(true);
  };

  return (
    <>
      <AnalyticsRouteObserver lang={urlLang} />
      <MotionProvider>
        <ScrollManager>
          <ScrollProgress />
          <div className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#080808] dark:bg-[#060911] dark:text-[#F4F6FB] antialiased selection:bg-[#2463BF] selection:text-white transition-colors duration-300">
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-[#081B48] focus:px-5 focus:py-2.5 focus:text-xs focus:font-medium focus:text-white focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-[#7BB0FF]"
            >
              {urlLang === 'fr' ? 'Aller au contenu principal' : 'Skip to main content'}
            </a>

            <Navbar
              lang={urlLang}
              theme={theme}
              onChangeLang={handleChangeLang}
              onToggleTheme={toggleTheme}
              onBecomeMember={() => openBooking({ type: 'abonnement' })}
            />

            <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
              <PageTransition>
                <Routes>
                  {/* French Canonical Routes */}
                  <Route path="/" element={<HomePage lang="fr" onOpenBooking={openBooking} />} />
                  <Route path="/a-propos" element={<AboutPage lang="fr" onOpenBooking={openBooking} />} />
                  <Route path="/services" element={<ServicesPage lang="fr" onOpenBooking={openBooking} />} />
                  <Route path="/galerie" element={<GalleryPage lang="fr" onOpenBooking={openBooking} />} />
                  <Route path="/evenements" element={<EventsPage lang="fr" onOpenBooking={openBooking} />} />
                  <Route path="/contact" element={<ContactPage lang="fr" onOpenBooking={openBooking} />} />
                  <Route path="/confidentialite" element={<PrivacyPage lang="fr" />} />
                  <Route path="/mentions-legales" element={<LegalPage lang="fr" />} />

                  {/* English Canonical Routes */}
                  <Route path="/en" element={<HomePage lang="en" onOpenBooking={openBooking} />} />
                  <Route path="/en/" element={<HomePage lang="en" onOpenBooking={openBooking} />} />
                  <Route path="/en/about" element={<AboutPage lang="en" onOpenBooking={openBooking} />} />
                  <Route path="/en/services" element={<ServicesPage lang="en" onOpenBooking={openBooking} />} />
                  <Route path="/en/gallery" element={<GalleryPage lang="en" onOpenBooking={openBooking} />} />
                  <Route path="/en/events" element={<EventsPage lang="en" onOpenBooking={openBooking} />} />
                  <Route path="/en/contact" element={<ContactPage lang="en" onOpenBooking={openBooking} />} />
                  <Route path="/en/privacy" element={<PrivacyPage lang="en" />} />
                  <Route path="/en/legal-notice" element={<LegalPage lang="en" />} />

                  {/* Legacy App & WordPress Redirects */}
                  <Route path="/services/fitness" element={<Navigate to="/services#fitness" replace />} />
                  <Route path="/services/wellness" element={<Navigate to="/services#wellness" replace />} />
                  <Route path="/services/clinique" element={<Navigate to="/services#clinique" replace />} />
                  <Route path="/services/coffee-shop" element={<Navigate to="/services#coffee-shop" replace />} />
                  <Route path="/services/salle-reunion" element={<Navigate to="/services#salle-de-reunion" replace />} />
                  <Route path="/coachs" element={<Navigate to="/a-propos#coaches" replace />} />
                  <Route path="/planning" element={<Navigate to="/#schedule" replace />} />
                  <Route path="/abonnements" element={<Navigate to="/#membership" replace />} />
                  <Route path="/faq" element={<Navigate to="/#faq" replace />} />
                  <Route path="/reservation" element={<Navigate to="/contact" replace />} />
                  <Route path="/evenements/*" element={<Navigate to="/evenements" replace />} />
                  <Route path="/fr/maison" element={<Navigate to="/" replace />} />
                  <Route path="/fr/experience-2" element={<Navigate to="/a-propos" replace />} />
                  <Route path="/experience" element={<Navigate to="/en/about" replace />} />
                  <Route path="/fr/entrainement" element={<Navigate to="/services#fitness" replace />} />
                  <Route path="/training" element={<Navigate to="/en/services#fitness" replace />} />
                  <Route path="/fr/cours" element={<Navigate to="/#schedule" replace />} />
                  <Route path="/fr/adhesion" element={<Navigate to="/#membership" replace />} />
                  <Route path="/membership" element={<Navigate to="/en/#membership" replace />} />
                  <Route path="/fr/contact-2" element={<Navigate to="/contact" replace />} />
                  <Route path="/hello-world" element={<Navigate to="/evenements" replace />} />

                  <Route path="*" element={<NotFoundPage lang={urlLang} />} />
                </Routes>
              </PageTransition>
            </main>

            <Footer
              lang={urlLang}
              theme={theme}
              onOpenAiSlot={() => setAiSlotOpen(true)}
              onOpenCookiePreferences={() => setCookiePrefsOpen(true)}
            />

            <WhatsAppButton lang={urlLang} />
            <CookieConsent
              lang={urlLang}
              preferencesOpen={cookiePrefsOpen}
              onOpenPreferences={() => setCookiePrefsOpen(true)}
              onClosePreferences={() => setCookiePrefsOpen(false)}
            />

            <BookingModal
              isOpen={bookingOpen}
              lang={urlLang}
              initialContext={bookingContext}
              onClose={() => setBookingOpen(false)}
            />

            {FEATURES.aiConciergeEnabled && (
              <FitInAiSlot
                isOpen={aiSlotOpen}
                lang={urlLang}
                onClose={() => setAiSlotOpen(false)}
              />
            )}
          </div>
        </ScrollManager>
      </MotionProvider>
    </>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}

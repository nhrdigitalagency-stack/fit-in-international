import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { localizePath } from '../config/routes';
import { Lang } from '../types';
import { SEOHead } from '../components/shared/SEOHead';
import { AnimatedText } from '../components/animations/AnimatedText';

interface NotFoundPageProps {
  lang: Lang;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ lang }) => {
  return (
    <section className="min-h-[75vh] bg-[#FFFFFF] dark:bg-[#060911] text-[#080808] dark:text-[#F4F6FB] flex flex-col items-center justify-center px-5 text-center pt-28 pb-16 transition-colors duration-300">
      <SEOHead
        title={lang === 'fr' ? 'Page introuvable (404) | FIT IN International' : 'Page Not Found (404) | FIT IN International'}
        description={lang === 'fr' ? 'Page introuvable' : 'Page not found'}
        path="/404"
        lang={lang}
        noIndex
      />
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#2463BF] dark:text-[#7BB0FF]">
        FIT IN INTERNATIONAL
      </p>
      <AnimatedText mode="fade" immediate className="mt-3">
        <h1
          className="font-light tracking-[-0.05em] leading-none text-[#081B48] dark:text-[#7BB0FF]"
          style={{ fontSize: 'clamp(5rem, 16vw, 12rem)' }}
        >
          404
        </h1>
      </AnimatedText>
      <AnimatedText mode="fade" immediate delay={0.12} className="mt-4 max-w-md">
        <p className="text-sm sm:text-base text-[#5E626E] dark:text-[#94A3B8]">
          {lang === 'fr'
            ? 'Cette page n’existe pas ou a été déplacée vers l’un de nos six espaces principaux.'
            : 'This page could not be found or has moved to one of our main routes.'}
        </p>
      </AnimatedText>
      <Link
        to={localizePath('/', lang)}
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#081B48] dark:bg-[#2463BF] px-6 py-3.5 text-xs font-medium text-white hover:bg-[#2463BF] dark:hover:bg-[#3A7AE0] transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{lang === 'fr' ? 'Retour à l’accueil' : 'Return Home'}</span>
      </Link>
    </section>
  );
};

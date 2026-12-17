import React from 'react';
import { Link } from 'react-router-dom';
import { localizePath } from '../config/routes';
import { CONTACT_INFO } from '../data/contact';
import { Lang } from '../types';
import { SEOHead } from '../components/shared/SEOHead';
import { AnimatedText } from '../components/animations/AnimatedText';

interface LegalPageProps {
  lang: Lang;
}

export const LegalPage: React.FC<LegalPageProps> = ({ lang }) => {
  return (
    <div className="bg-[#FFFFFF] dark:bg-[#060911] text-[#080808] dark:text-[#F4F6FB] pt-32 pb-20 px-5 sm:px-8 transition-colors duration-300">
      <SEOHead routeKey="legal" path={localizePath('/mentions-legales', lang)} lang={lang} />

      <div className="mx-auto max-w-3xl space-y-8">
        <AnimatedText mode="fade" immediate className="space-y-3 border-b border-[#080808]/10 dark:border-white/12 pb-8">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#2463BF] dark:text-[#7BB0FF]">
            FIT IN INTERNATIONAL
          </p>
          <h1 className="text-4xl sm:text-5xl font-light tracking-[-0.03em]">
            {lang === 'fr' ? 'Mentions légales' : 'Legal Notice'}
          </h1>
        </AnimatedText>

        <AnimatedText mode="fade" immediate delay={0.12} className="space-y-5 text-sm leading-relaxed text-[#363942] dark:text-[#CBD5E1]">
          <p>
            <strong>{lang === 'fr' ? 'Éditeur :' : 'Publisher:'}</strong> FIT IN INTERNATIONAL —{' '}
            {CONTACT_INFO.location[lang]}
          </p>
          <p>
            <strong>{lang === 'fr' ? 'Téléphone & WhatsApp :' : 'Phone & WhatsApp:'}</strong>{' '}
            {CONTACT_INFO.phoneDisplay}
          </p>
          <p>
            <strong>{lang === 'fr' ? 'Site officiel :' : 'Website:'}</strong>{' '}
            {CONTACT_INFO.website}
          </p>
          <p>
            {lang === 'fr'
              ? 'Les informations tarifaires affichées (Classes, Wellness, Premium et frais d’inscription associés) ainsi que la remise de 10 % à la Clinique pour les membres s’appliquent sous réserve des conditions communiquées à l’accueil du club.'
              : 'Displayed membership fees (Classes, Wellness, Premium and associated registration fees) and the 10% Clinic member discount apply subject to reception terms.'}
          </p>

          <div className="rounded-2xl bg-[#F2F2F4] dark:bg-[#101625] border border-transparent dark:border-white/10 p-5 text-xs text-[#5E626E] dark:text-[#94A3B8] space-y-1.5">
            <strong className="block text-[#080808] dark:text-[#F4F6FB]">
              {lang === 'fr'
                ? 'Informations juridiques en cours de validation :'
                : 'Legal registration details pending confirmation:'}
            </strong>
            <p>
              {lang === 'fr'
                ? '• Raison sociale juridique complète, forme sociale et capital social.'
                : '• Full legal entity name, corporate form and share capital.'}
            </p>
            <p>
              {lang === 'fr'
                ? '• Numéro d’immatriculation (RCCM / NIU), adresse postale exacte et directeur de publication.'
                : '• Company registration number (RCCM / Tax ID), exact street address and publication director.'}
            </p>
          </div>
        </AnimatedText>

        <Link
          to={localizePath('/', lang)}
          className="inline-flex rounded-full border border-[#080808]/15 dark:border-white/20 px-6 py-2.5 text-xs font-medium hover:bg-[#080808] dark:hover:bg-white hover:text-white dark:hover:text-[#081B48] transition-colors"
        >
          {lang === 'fr' ? 'Retour à l’accueil' : 'Back to Home'}
        </Link>
      </div>
    </div>
  );
};

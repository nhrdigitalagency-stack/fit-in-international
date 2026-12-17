import React from 'react';
import { Link } from 'react-router-dom';
import { localizePath } from '../config/routes';
import { CONTACT_INFO } from '../data/contact';
import { Lang } from '../types';
import { SEOHead } from '../components/shared/SEOHead';
import { AnimatedText } from '../components/animations/AnimatedText';

interface PrivacyPageProps {
  lang: Lang;
}

export const PrivacyPage: React.FC<PrivacyPageProps> = ({ lang }) => {
  return (
    <div className="bg-[#FFFFFF] dark:bg-[#060911] text-[#080808] dark:text-[#F4F6FB] pt-32 pb-20 px-5 sm:px-8 transition-colors duration-300">
      <SEOHead routeKey="privacy" path={localizePath('/confidentialite', lang)} lang={lang} />

      <div className="mx-auto max-w-3xl space-y-8">
        <AnimatedText mode="fade" immediate className="space-y-3 border-b border-[#080808]/10 dark:border-white/12 pb-8">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#2463BF] dark:text-[#7BB0FF]">
            FIT IN INTERNATIONAL
          </p>
          <h1 className="text-4xl sm:text-5xl font-light tracking-[-0.03em]">
            {lang === 'fr' ? 'Politique de confidentialité' : 'Privacy Policy'}
          </h1>
        </AnimatedText>

        <AnimatedText mode="fade" immediate delay={0.12} className="space-y-5 text-sm leading-relaxed text-[#363942] dark:text-[#CBD5E1]">
          <p>
            {lang === 'fr'
              ? 'Les informations saisies dans les formulaires du site (nom complet, téléphone, adresse email, service ou formule souhaitée et message) sont utilisées exclusivement pour traiter votre demande de visite, d’inscription ou d’information auprès de FIT IN International.'
              : 'Information entered in forms on this site (full name, phone number, email address, requested service or plan and message) is used solely to process your tour, membership or information request with FIT IN International.'}
          </p>
          <p>
            {lang === 'fr'
              ? 'Aucune donnée médicale sensible n’est demandée ni collectée dans nos formulaires publics, y compris pour les demandes liées à la Clinique FIT IN. Aucun événement publicitaire n’est transmis lors des interactions liées à la Clinique.'
              : 'No sensitive medical information is requested or collected in public website forms, including inquiries related to the FIT IN Clinic. No advertising telemetry is sent for Clinic-related interactions.'}
          </p>
          <p>
            {lang === 'fr'
              ? 'Aucune donnée personnelle issue de vos formulaires n’est stockée de manière persistante dans le navigateur (localStorage). Seules vos préférences techniques non sensibles (thème clair/sombre et choix de confidentialité) sont conservées localement.'
              : 'No personal data from forms is persistently stored in your browser (localStorage). Only non-sensitive interface preferences (light/dark theme and cookie consent choices) are retained locally.'}
          </p>
          <p>
            {lang === 'fr'
              ? 'Vous pouvez modifier ou retirer votre consentement aux traceurs à tout moment via le lien « Préférences de confidentialité » situé en pied de page.'
              : 'You may update or withdraw your tracker consent at any time via the "Privacy Preferences" link in the website footer.'}
          </p>
          <p>
            {lang === 'fr' ? 'Contact direct :' : 'Direct contact:'} {CONTACT_INFO.phoneDisplay}
          </p>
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

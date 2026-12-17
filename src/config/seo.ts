import { CONTACT_INFO } from '../data/contact';
import { MEMBERSHIP_PLANS } from '../data/memberships';
import { Lang } from '../types';
import {
  RouteKey,
  ROUTE_PAIRS,
  SITE_ORIGIN,
  findRoutePairByPathname,
  normalizePathname,
} from './routes';

export interface RouteSeoEntry {
  title: Record<Lang, string>;
  description: Record<Lang, string>;
  keywords: Record<Lang, string>;
  schemaType: 'WebPage' | 'AboutPage' | 'ContactPage' | 'CollectionPage';
  breadcrumbLabel: Record<Lang, string>;
  noIndex?: boolean;
}

export const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/images/hero/og-fit-in-yaounde.jpg`;

export const SEO_CONFIG: Record<RouteKey, RouteSeoEntry> = {
  home: {
    title: {
      fr: 'FIT IN International | Fitness & Wellness à Yaoundé',
      en: 'FIT IN International | Fitness & Wellness in Yaoundé',
    },
    description: {
      fr: 'Découvrez FIT IN International à Yaoundé : salle de sport, wellness, sauna, hammam, clinique et espaces lifestyle. Explorez nos services et abonnements.',
      en: 'Discover FIT IN International in Yaoundé: gym, wellness, sauna, hammam, clinic and lifestyle spaces. Explore our services and memberships.',
    },
    keywords: {
      fr: 'FIT IN International, salle de sport à Yaoundé, fitness Yaoundé, salle de sport haut de gamme Yaoundé, wellness Yaoundé, sauna Yaoundé, hammam Yaoundé, cours collectifs Yaoundé',
      en: 'FIT IN International, gym in Yaoundé, fitness Yaoundé, wellness center Yaoundé, premium fitness club Cameroon, sauna Yaoundé, hammam Yaoundé',
    },
    schemaType: 'WebPage',
    breadcrumbLabel: { fr: 'Accueil', en: 'Home' },
  },
  about: {
    title: {
      fr: 'À propos de FIT IN International | Fitness & Lifestyle',
      en: 'About FIT IN International | Fitness & Lifestyle',
    },
    description: {
      fr: "Découvrez l'univers FIT IN International, notre philosophie, nos infrastructures et notre équipe dédiée au fitness et au bien-être à Yaoundé.",
      en: 'Discover FIT IN International, our philosophy, facilities and team dedicated to fitness and wellness in Yaoundé.',
    },
    keywords: {
      fr: 'FIT IN International Yaoundé, club fitness haut de gamme Cameroun, centre de bien-être Yaoundé, accompagnement sportif Yaoundé',
      en: 'About FIT IN International, premium fitness club Cameroon, wellness center Yaoundé, coaching Yaoundé',
    },
    schemaType: 'AboutPage',
    breadcrumbLabel: { fr: 'À propos', en: 'About' },
  },
  services: {
    title: {
      fr: 'Fitness, Wellness & Clinique à Yaoundé | FIT IN',
      en: 'Fitness, Wellness & Clinic in Yaoundé | FIT IN',
    },
    description: {
      fr: 'Découvrez les services FIT IN International : fitness, sauna, hammam, clinique, coffee shop et salle de réunion à Yaoundé.',
      en: 'Discover FIT IN International services in Yaoundé: fitness, sauna, hammam, clinic, coffee shop and meeting room.',
    },
    keywords: {
      fr: 'musculation Yaoundé, cours collectifs Yaoundé, sauna Yaoundé, hammam Yaoundé, infusions de vitamines Yaoundé, blanchiment dentaire Yaoundé, coffee shop Yaoundé, salle de réunion Yaoundé',
      en: 'gym Yaoundé, group classes Yaoundé, sauna hammam Yaoundé, vitamin infusions Yaoundé, teeth whitening Yaoundé, coffee shop Yaoundé, meeting room Yaoundé',
    },
    schemaType: 'WebPage',
    breadcrumbLabel: { fr: 'Services', en: 'Services' },
  },
  gallery: {
    title: {
      fr: 'Galerie & Infrastructures | FIT IN International',
      en: 'Gallery & Facilities | FIT IN International',
    },
    description: {
      fr: 'Découvrez en images les espaces fitness, wellness et lifestyle de FIT IN International à Yaoundé.',
      en: 'Explore in images the fitness, wellness and lifestyle spaces of FIT IN International in Yaoundé.',
    },
    keywords: {
      fr: 'galerie FIT IN Yaoundé, infrastructures fitness Yaoundé, sauna hammam photos Yaoundé, coffee shop Yaoundé',
      en: 'FIT IN Yaoundé gallery, fitness facilities Yaoundé, wellness center Cameroon photos',
    },
    schemaType: 'CollectionPage',
    breadcrumbLabel: { fr: 'Galerie', en: 'Gallery' },
  },
  events: {
    title: {
      fr: 'Événements Fitness & Wellness | FIT IN Yaoundé',
      en: 'Fitness & Wellness Events | FIT IN Yaoundé',
    },
    description: {
      fr: 'Retrouvez les événements, activités sportives et rendez-vous communautaires de FIT IN International à Yaoundé.',
      en: 'Explore fitness events, wellness activities and community gatherings hosted by FIT IN International in Yaoundé.',
    },
    keywords: {
      fr: 'événements fitness Yaoundé, Blue Motion FIT IN, The Pink Takeover Yaoundé, communauté bien-être Yaoundé',
      en: 'fitness events Yaoundé, Blue Motion FIT IN, The Pink Takeover Yaoundé, wellness community Cameroon',
    },
    schemaType: 'CollectionPage',
    breadcrumbLabel: { fr: 'Événements', en: 'Events' },
  },
  contact: {
    title: {
      fr: 'Contact & Réservation | FIT IN International Yaoundé',
      en: 'Contact & Booking | FIT IN International Yaoundé',
    },
    description: {
      fr: 'Contactez FIT IN International à Yaoundé pour découvrir nos services, demander des informations ou réserver une visite.',
      en: 'Contact FIT IN International in Yaoundé to explore our services, request information or schedule a club visit.',
    },
    keywords: {
      fr: 'contact FIT IN International, réserver visite salle de sport Yaoundé, abonnement fitness Yaoundé, WhatsApp FIT IN',
      en: 'contact FIT IN International, book gym visit Yaoundé, fitness membership Cameroon',
    },
    schemaType: 'ContactPage',
    breadcrumbLabel: { fr: 'Contact', en: 'Contact' },
  },
  privacy: {
    title: {
      fr: 'Politique de confidentialité | FIT IN International',
      en: 'Privacy Policy | FIT IN International',
    },
    description: {
      fr: 'Politique de confidentialité et gestion des données personnelles sur FIT IN International à Yaoundé.',
      en: 'Privacy policy and personal data protection practices at FIT IN International in Yaoundé.',
    },
    keywords: {
      fr: 'confidentialité FIT IN International, protection des données',
      en: 'privacy policy FIT IN International',
    },
    schemaType: 'WebPage',
    breadcrumbLabel: { fr: 'Confidentialité', en: 'Privacy' },
    noIndex: true,
  },
  legal: {
    title: {
      fr: 'Mentions légales | FIT IN International',
      en: 'Legal Notice | FIT IN International',
    },
    description: {
      fr: 'Mentions légales de FIT IN International à Yaoundé, Cameroun.',
      en: 'Legal notice for FIT IN International in Yaoundé, Cameroon.',
    },
    keywords: {
      fr: 'mentions légales FIT IN International, Yaoundé',
      en: 'legal notice FIT IN International, Yaoundé',
    },
    schemaType: 'WebPage',
    breadcrumbLabel: { fr: 'Mentions légales', en: 'Legal Notice' },
    noIndex: true,
  },
};

export function getCanonicalUrl(pathname: string): string {
  const norm = normalizePathname(pathname);
  return `${SITE_ORIGIN}${norm}`;
}

export function getAlternateLinks(pathname: string): {
  frUrl: string;
  enUrl: string;
  xDefaultUrl: string;
} | null {
  const pair = findRoutePairByPathname(pathname);
  if (!pair || !pair.indexable) return null;
  return {
    frUrl: `${SITE_ORIGIN}${pair.fr}`,
    enUrl: `${SITE_ORIGIN}${pair.en}`,
    xDefaultUrl: `${SITE_ORIGIN}${pair.fr}`,
  };
}

export function buildOrganizationEntity(): Record<string, unknown> {
  const address: Record<string, unknown> = {
    '@type': 'PostalAddress',
    addressLocality: CONTACT_INFO.city,
    addressCountry: 'CM',
  };
  if (CONTACT_INFO.streetAddress) {
    address.streetAddress = CONTACT_INFO.streetAddress;
  }

  const org: Record<string, unknown> = {
    '@type': ['HealthClub', 'Organization'],
    '@id': `${SITE_ORIGIN}/#organization`,
    name: 'FIT IN International',
    alternateName: 'FIT IN Wellness Club',
    url: `${SITE_ORIGIN}/`,
    image: DEFAULT_OG_IMAGE,
    telephone: '+237682986555',
    priceRange: '50000 - 900000 FCFA',
    address,
    areaServed: {
      '@type': 'City',
      name: 'Yaoundé',
    },
    sameAs: CONTACT_INFO.socials.map((s) => s.href),
  };

  if (CONTACT_INFO.coordinates) {
    org.geo = {
      '@type': 'GeoCoordinates',
      latitude: CONTACT_INFO.coordinates.latitude,
      longitude: CONTACT_INFO.coordinates.longitude,
    };
  }

  return org;
}

export function buildRouteStructuredData(opts: {
  routeKey?: RouteKey;
  title: string;
  description: string;
  pathname: string;
  lang: Lang;
  noIndex?: boolean;
}): Record<string, unknown> | null {
  if (opts.noIndex) return null;

  const normPath = normalizePathname(opts.pathname);
  const canonicalUrl = getCanonicalUrl(normPath);
  const pair = ROUTE_PAIRS.find((r) => r.key === opts.routeKey) ?? findRoutePairByPathname(normPath);
  const seoEntry = pair ? SEO_CONFIG[pair.key] : undefined;
  const schemaType = seoEntry?.schemaType ?? 'WebPage';
  const homeUrl = `${SITE_ORIGIN}${opts.lang === 'en' ? '/en/' : '/'}`;

  const breadcrumbItems: Record<string, unknown>[] = [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'FIT IN International',
      item: homeUrl,
    },
  ];

  if (pair && pair.key !== 'home') {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 2,
      name: seoEntry?.breadcrumbLabel[opts.lang] || opts.title,
      item: canonicalUrl,
    });
  }

  const graph: Record<string, unknown>[] = [
    buildOrganizationEntity(),
    {
      '@type': 'WebSite',
      '@id': `${SITE_ORIGIN}/#website`,
      url: `${SITE_ORIGIN}/`,
      name: 'FIT IN International',
      inLanguage: ['fr-CM', 'en'],
      publisher: { '@id': `${SITE_ORIGIN}/#organization` },
    },
    {
      '@type': schemaType,
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: opts.title,
      description: opts.description,
      inLanguage: opts.lang === 'fr' ? 'fr-CM' : 'en',
      isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
      about: { '@id': `${SITE_ORIGIN}/#organization` },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbItems,
    },
  ];

  if (pair?.key === 'home') {
    graph.push({
      '@type': 'OfferCatalog',
      name: opts.lang === 'fr' ? 'Abonnements FIT IN International' : 'FIT IN International Memberships',
      itemListElement: MEMBERSHIP_PLANS.map((plan) => ({
        '@type': 'Offer',
        name: `FIT IN ${plan.name}`,
        priceCurrency: 'XAF',
        price: plan.monthlyPrice,
        description:
          opts.lang === 'fr'
            ? `${plan.name} — ${plan.monthlyPrice.toLocaleString('fr-FR')} FCFA / mois (+ ${plan.registrationFee.toLocaleString('fr-FR')} FCFA frais d'inscription)`
            : `${plan.name} — ${plan.monthlyPrice.toLocaleString('en-US')} FCFA / month (+ ${plan.registrationFee.toLocaleString('en-US')} FCFA registration fee)`,
        offeredBy: { '@id': `${SITE_ORIGIN}/#organization` },
      })),
    });
  }

  if (pair?.key === 'services') {
    const serviceNames =
      opts.lang === 'fr'
        ? [
            'Fitness & Musculation',
            'Wellness (Sauna & Hammam)',
            'Clinique FIT IN',
            'Coffee Shop & Lobby',
            'Salle de réunion',
          ]
        : [
            'Fitness & Strength',
            'Wellness (Sauna & Hammam)',
            'FIT IN Clinic',
            'Coffee Shop & Lobby',
            'Meeting Room',
          ];

    serviceNames.forEach((name) => {
      graph.push({
        '@type': 'Service',
        name,
        provider: { '@id': `${SITE_ORIGIN}/#organization` },
        areaServed: {
          '@type': 'City',
          name: 'Yaoundé',
        },
      });
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

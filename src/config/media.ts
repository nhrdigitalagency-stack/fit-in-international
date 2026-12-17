import { Lang } from '../types';

export type MediaProvenance =
  | 'official_fitin_photo'
  | 'official_fitin_graphic'
  | 'ai_editorial_illustration'
  | 'social_share_derivative';

export type MediaValidationStatus = 'verified' | 'illustrative_pending_official';

export interface MediaRegistryEntry {
  id: string;
  path: string;
  category: 'hero' | 'coaches' | 'fitness' | 'wellness' | 'coffee-shop' | 'evenements' | 'pricing' | 'seo';
  alt: Record<Lang, string>;
  provenance: MediaProvenance;
  validationStatus: MediaValidationStatus;
  rights: string;
}

export const MEDIA_REGISTRY: MediaRegistryEntry[] = [
  {
    id: 'hero-athlete',
    path: '/images/hero/hero-athlete-fit-in-yaounde.webp',
    category: 'hero',
    alt: {
      fr: 'Athlète FIT IN International réalisant un exercice dynamique avec haltères',
      en: 'FIT IN International athlete performing a dynamic dumbbell plank row',
    },
    provenance: 'ai_editorial_illustration',
    validationStatus: 'illustrative_pending_official',
    rights: 'Internal brand editorial derivative (non-facility portrait)',
  },
  {
    id: 'og-share',
    path: '/images/hero/og-fit-in-yaounde.jpg',
    category: 'seo',
    alt: {
      fr: 'FIT IN International — Fitness, Wellness & Lifestyle à Yaoundé',
      en: 'FIT IN International — Fitness, Wellness & Lifestyle in Yaoundé',
    },
    provenance: 'social_share_derivative',
    validationStatus: 'verified',
    rights: 'Generated brand OpenGraph card (1200x630)',
  },
  {
    id: 'coffee-shop-signature',
    path: '/images/facilities/coffee-shop-fit-in-yaounde.webp',
    category: 'coffee-shop',
    alt: {
      fr: 'Boisson signature servie au Coffee Shop FIT IN International à Yaoundé',
      en: 'Signature beverage served at FIT IN International Coffee Shop in Yaoundé',
    },
    provenance: 'official_fitin_photo',
    validationStatus: 'verified',
    rights: 'Official FIT IN client photography (fit_in_photos__1_of_139)',
  },
  {
    id: 'blue-motion-event',
    path: '/images/facilities/blue-motion-fit-in-yaounde.webp',
    category: 'evenements',
    alt: {
      fr: 'Membre de l’équipe FIT IN International lors de l’événement Blue Motion à Yaoundé',
      en: 'FIT IN International team member during the Blue Motion event in Yaoundé',
    },
    provenance: 'official_fitin_photo',
    validationStatus: 'verified',
    rights: 'Official FIT IN client photography (fit_in_photos_2__6_of_103)',
  },
  {
    id: 'pricing-grid-poster',
    path: '/images/facilities/grille-abonnements-fit-in-yaounde.webp',
    category: 'pricing',
    alt: {
      fr: 'Grille tarifaire officielle FIT IN International 2026',
      en: 'Official FIT IN International 2026 membership rate poster',
    },
    provenance: 'official_fitin_graphic',
    validationStatus: 'verified',
    rights: 'Official FIT IN promotional pricing sheet (not an interior facility photo)',
  },
  {
    id: 'gym-floor-editorial',
    path: '/images/facilities/fit-in-international-gym-yaounde.webp',
    category: 'fitness',
    alt: {
      fr: 'Visuel éditorial d’ambiance musculation et studio fitness',
      en: 'Illustrative editorial visual of strength and cardio studio atmosphere',
    },
    provenance: 'ai_editorial_illustration',
    validationStatus: 'illustrative_pending_official',
    rights: 'Illustrative editorial visual pending official 1st-floor gym photographs',
  },
  {
    id: 'wellness-sauna-editorial',
    path: '/images/facilities/sauna-hammam-fit-in-yaounde.webp',
    category: 'wellness',
    alt: {
      fr: 'Visuel éditorial d’ambiance sauna et espace de détente thermale',
      en: 'Illustrative editorial visual of sauna and thermal relaxation atmosphere',
    },
    provenance: 'ai_editorial_illustration',
    validationStatus: 'illustrative_pending_official',
    rights: 'Illustrative editorial visual pending official Sauna & Hammam photographs',
  },
  {
    id: 'coach-force-editorial',
    path: '/images/coaches/coach-force-fit-in-yaounde.webp',
    category: 'coaches',
    alt: {
      fr: 'Visuel éditorial illustrant l’encadrement force et conditionnement physique',
      en: 'Illustrative editorial visual representing strength and conditioning coaching',
    },
    provenance: 'ai_editorial_illustration',
    validationStatus: 'illustrative_pending_official',
    rights: 'Illustrative AI portrait — must not be presented as a named FIT IN coach',
  },
  {
    id: 'coach-mobilite-editorial',
    path: '/images/coaches/coach-mobilite-fit-in-yaounde.webp',
    category: 'coaches',
    alt: {
      fr: 'Visuel éditorial illustrant l’encadrement mobilité et Pilates',
      en: 'Illustrative editorial visual representing mobility and Pilates coaching',
    },
    provenance: 'ai_editorial_illustration',
    validationStatus: 'illustrative_pending_official',
    rights: 'Illustrative AI portrait — must not be presented as a named FIT IN coach',
  },
  {
    id: 'coach-boxe-editorial',
    path: '/images/coaches/coach-boxe-fit-in-yaounde.webp',
    category: 'coaches',
    alt: {
      fr: 'Visuel éditorial illustrant l’encadrement boxe et cardio',
      en: 'Illustrative editorial visual representing boxing and cardio coaching',
    },
    provenance: 'ai_editorial_illustration',
    validationStatus: 'illustrative_pending_official',
    rights: 'Illustrative AI portrait — must not be presented as a named FIT IN coach',
  },
];

/**
 * Central media accessors.
 */
export const MEDIA_ASSETS = {
  hero: {
    videoMp4: '/videos/hero-athlete-dumbbell-row.mp4',
    fallbackImage: '/images/hero/hero-athlete-dumbbell-row-poster.webp',
    miniCardImage: '/images/facilities/coffee-shop-fit-in-yaounde.webp',
    ogImage: 'https://fitininternational.com/images/hero/og-fit-in-yaounde.jpg',
  },
  about: {
    mainImage: '/images/facilities/coffee-shop-fit-in-yaounde.webp',
  },
  coaches: {
    coach01: '/images/coaches/coach-force-fit-in-yaounde.webp',
    coach02: '/images/coaches/coach-mobilite-fit-in-yaounde.webp',
    coach03: '/images/coaches/coach-boxe-fit-in-yaounde.webp',
  },
  facilities: {
    gymFloor: '/images/facilities/fit-in-international-gym-yaounde.webp',
    wellnessSauna: '/images/facilities/sauna-hammam-fit-in-yaounde.webp',
    coffeeShop: '/images/facilities/coffee-shop-fit-in-yaounde.webp',
    clubPoster: '/images/facilities/grille-abonnements-fit-in-yaounde.webp',
  },
  events: {
    blueMotion: '/images/facilities/blue-motion-fit-in-yaounde.webp',
  },
} as const;

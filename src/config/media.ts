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
  category: 'hero' | 'coaches' | 'fitness' | 'wellness' | 'coffee-shop' | 'salle-de-reunion' | 'evenements' | 'pricing' | 'seo';
  alt: Record<Lang, string>;
  provenance: MediaProvenance;
  validationStatus: MediaValidationStatus;
  rights: string;
}

/** Central media accessors. */
export const MEDIA_ASSETS = {
  hero: {
    videoMp4: '/videos/hero-athlete-push-up.mp4',
    fallbackImage: '/images/hero/hero-athlete-push-up-poster.webp',
    miniCardImage: '/images/facilities/coffee-shop-fit-in-yaounde.webp',
    ogImage: 'https://fitininternational.com/images/hero/og-fit-in-yaounde.jpg',
  },
  about: {
    mainImage: '/images/facilities/facade-fit-in-yaounde.webp',
  },
  coaches: {
    coach01: '/images/coaches/coach-force-fit-in-yaounde.webp',
    coach02: '/images/coaches/coach-mobilite-fit-in-yaounde.webp',
    coach03: '/images/coaches/coach-boxe-fit-in-yaounde.webp',
  },
  facilities: {
    gymFloor: '/images/facilities/plateau-fitness-yaounde.webp',
    wellnessSauna: '/images/facilities/sauna-bois-yaounde.webp',
    coffeeShop: '/images/facilities/coffee-shop-fit-in-yaounde.webp',
    lounge: '/images/facilities/lobby-fit-in-yaounde.webp',
    meetingRoom: '/images/facilities/salle-reunion-yaounde.webp',
    clubPoster: '/images/facilities/grille-abonnements-fit-in-yaounde.webp',
  },
  events: {
    blueMotion: '/images/events/blue-motion-equipe.webp',
    pinkTakeover: '/images/events/pink-takeover-yaounde.webp',
  },
} as const;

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
    path: MEDIA_ASSETS.events.blueMotion,
    category: 'evenements',
    alt: {
      fr: 'Photo de groupe lors de Blue Motion à Yaoundé',
      en: 'Group photo at Blue Motion in Yaoundé',
    },
    provenance: 'official_fitin_photo',
    validationStatus: 'verified',
    rights: 'FIT IN client photography (novembre bleu, 96 of 103)',
  },
  {
    id: 'pink-takeover-event',
    path: MEDIA_ASSETS.events.pinkTakeover,
    category: 'evenements',
    alt: {
      fr: 'Arche de ballons roses à l’entrée de The Pink Takeover',
      en: 'Pink balloon arch at the entrance to The Pink Takeover',
    },
    provenance: 'official_fitin_photo',
    validationStatus: 'verified',
    rights: 'FIT IN client photography (octobre rose, Fit In Rose-2)',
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
    id: 'gym-floor',
    path: MEDIA_ASSETS.facilities.gymFloor,
    category: 'fitness',
    alt: {
      fr: 'Plateau de musculation et de cardio de FIT IN International',
      en: 'Strength and cardio floor at FIT IN International',
    },
    provenance: 'official_fitin_photo',
    validationStatus: 'verified',
    rights: 'FIT IN client photography (salle de sport, 18 of 139)',
  },
  {
    id: 'wellness-sauna',
    path: MEDIA_ASSETS.facilities.wellnessSauna,
    category: 'wellness',
    alt: {
      fr: 'Banquettes en bois dans le sauna FIT IN International',
      en: 'Wooden benches inside the FIT IN International sauna',
    },
    provenance: 'official_fitin_photo',
    validationStatus: 'verified',
    rights: 'FIT IN client photography (sauna & Hamman, 121 of 139)',
  },
  {
    id: 'meeting-room',
    path: MEDIA_ASSETS.facilities.meetingRoom,
    category: 'salle-de-reunion',
    alt: {
      fr: 'Table et fauteuils dans la salle de réunion FIT IN International',
      en: 'Table and chairs in the FIT IN International meeting room',
    },
    provenance: 'official_fitin_photo',
    validationStatus: 'verified',
    rights: 'FIT IN client photography (salle de reunion, 108 of 139)',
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

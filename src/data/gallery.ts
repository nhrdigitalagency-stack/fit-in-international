import { Lang } from '../types';

export type GalleryCategory =
  | 'all'
  | 'fitness'
  | 'wellness'
  | 'coffee-shop'
  | 'evenements';

export interface GalleryMediaItem {
  id: string;
  category: Exclude<GalleryCategory, 'all'>;
  categoryLabel: Record<Lang, string>;
  title: Record<Lang, string>;
  caption: Record<Lang, string>;
  src: string;
  aspect: 'portrait' | 'landscape' | 'tall';
  isRealClubPhoto: boolean;
}

export const GALLERY_CATEGORIES: { key: GalleryCategory; label: Record<Lang, string> }[] = [
  { key: 'all', label: { fr: 'Tout', en: 'All' } },
  { key: 'coffee-shop', label: { fr: 'Coffee Shop', en: 'Coffee Shop' } },
  { key: 'evenements', label: { fr: 'Événements', en: 'Events' } },
  { key: 'fitness', label: { fr: 'Fitness (Aperçus)', en: 'Fitness (Previews)' } },
  { key: 'wellness', label: { fr: 'Wellness (Aperçus)', en: 'Wellness (Previews)' } },
];

/**
 * Institutional gallery items.
 * - Promotional rate sheets are kept out of the institutional photo gallery.
 * - Clinic and Meeting Room categories are omitted until official photographs are delivered
 *   rather than displaying unrelated coach portraits.
 */
export const GALLERY_ITEMS: GalleryMediaItem[] = [
  {
    id: 'gal-coffee',
    category: 'coffee-shop',
    categoryLabel: { fr: 'Coffee Shop', en: 'Coffee Shop' },
    title: { fr: 'Coffee Shop FIT IN — Boisson signature', en: 'FIT IN Coffee Shop — Signature Drink' },
    caption: {
      fr: 'Photographie officielle prise au sein du Coffee Shop FIT IN International à Yaoundé.',
      en: 'Official photograph captured inside FIT IN International’s Coffee Shop in Yaoundé.',
    },
    src: '/images/facilities/coffee-shop-fit-in-yaounde.webp',
    aspect: 'portrait',
    isRealClubPhoto: true,
  },
  {
    id: 'gal-blue-motion',
    category: 'evenements',
    categoryLabel: { fr: 'Événements', en: 'Events' },
    title: { fr: 'Blue Motion — Novembre Bleu 2026', en: 'Blue Motion — Blue November 2026' },
    caption: {
      fr: 'Photographie officielle de l’équipe et de la communauté FIT IN lors de Blue Motion (25 novembre 2026).',
      en: 'Official photo of the FIT IN team and community during Blue Motion (November 25, 2026).',
    },
    src: '/images/facilities/blue-motion-fit-in-yaounde.webp',
    aspect: 'landscape',
    isRealClubPhoto: true,
  },
  {
    id: 'gal-gym-concept',
    category: 'fitness',
    categoryLabel: { fr: 'Fitness', en: 'Fitness' },
    title: { fr: 'Ambiance Plateau Musculation & Cardio', en: 'Strength & Cardio Studio Atmosphere' },
    caption: {
      fr: 'Visuel éditorial d’illustration — photographies officielles du plateau musculation en cours d’intégration.',
      en: 'Illustrative editorial visual — official 1st-floor facility photography pending release.',
    },
    src: '/images/facilities/fit-in-international-gym-yaounde.webp',
    aspect: 'landscape',
    isRealClubPhoto: false,
  },
  {
    id: 'gal-wellness-concept',
    category: 'wellness',
    categoryLabel: { fr: 'Wellness', en: 'Wellness' },
    title: { fr: 'Ambiance Sauna & Hammam', en: 'Sauna & Hammam Atmosphere' },
    caption: {
      fr: 'Visuel éditorial d’illustration représentant l’univers thermique Sauna & Hammam.',
      en: 'Illustrative editorial visual representing the Sauna & Hammam thermal suite.',
    },
    src: '/images/facilities/sauna-hammam-fit-in-yaounde.webp',
    aspect: 'portrait',
    isRealClubPhoto: false,
  },
];

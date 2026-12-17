import { Lang } from '../types';

export type CoachPublicationStatus = 'published' | 'draft';

export interface CoachProfile {
  id: string;
  publicationStatus: CoachPublicationStatus;
  displayName: Record<Lang, string>;
  specialty: Record<Lang, string>;
  bio: Record<Lang, string>;
  disciplines: string[];
  certifications: Record<Lang, string[]>;
  qualificationNote: Record<Lang, string>;
  image: string | null;
  isOfficialPortrait: boolean;
  isPlaceholderName: boolean;
}

/**
 * Only profiles with `publicationStatus: 'published'` are displayed as named coaches.
 * Current placeholders remain `'draft'` until FIT IN provides verified names,
 * official portraits and confirmed certifications.
 */
export const COACHES_PROFILES: CoachProfile[] = [
  {
    id: 'coach-strength',
    publicationStatus: 'draft',
    displayName: { fr: 'Coach Force & HIIT', en: 'Strength & HIIT Coach' },
    specialty: {
      fr: 'Musculation · CrossFit · HIIT',
      en: 'Strength · CrossFit · HIIT',
    },
    bio: {
      fr: 'Encadrement technique sur le plateau du 1er étage, correction posturale sous charge et structuration de séances métaboliques adaptées au niveau de chaque membre.',
      en: 'Technical coaching on the 1st-floor gym, posture guidance under load, and structured metabolic conditioning tailored to each member.',
    },
    disciplines: ['Musculation', 'HIIT', 'CrossFit'],
    certifications: { fr: [], en: [] },
    qualificationNote: {
      fr: 'Nom et certifications individuelles à confirmer par la direction FIT IN.',
      en: 'Individual coach name & credentials to be confirmed by FIT IN management.',
    },
    image: null,
    isOfficialPortrait: false,
    isPlaceholderName: true,
  },
  {
    id: 'coach-mobility',
    publicationStatus: 'draft',
    displayName: { fr: 'Coach Mobilité & Pilates', en: 'Mobility & Pilates Coach' },
    specialty: {
      fr: 'Pilates · Zumba · Postural',
      en: 'Pilates · Zumba · Postural Flow',
    },
    bio: {
      fr: 'Travail du gainage profond, respiration maîtrisée, mobilité articulaire et séances collectives dynamiques favorisant la régularité et la récupération.',
      en: 'Core stability, breath-led movement, joint mobility and energizing group classes built for long-term consistency and recovery.',
    },
    disciplines: ['Pilates', 'Zumba', 'Mobilité'],
    certifications: { fr: [], en: [] },
    qualificationNote: {
      fr: 'Nom et certifications individuelles à confirmer par la direction FIT IN.',
      en: 'Individual coach name & credentials to be confirmed by FIT IN management.',
    },
    image: null,
    isOfficialPortrait: false,
    isPlaceholderName: true,
  },
  {
    id: 'coach-conditioning',
    publicationStatus: 'draft',
    displayName: { fr: 'Coach Boxe & Cardio', en: 'Boxing & Cardio Coach' },
    specialty: {
      fr: 'Boxe · Spinning · Endurance',
      en: 'Boxing · Spinning · Conditioning',
    },
    bio: {
      fr: 'Travail cardio-vasculaire rythmé, coordination technique en boxe et sessions de Spinning haute intensité dans le studio collectif.',
      en: 'Rhythm-driven cardiovascular conditioning, technical boxing drills and high-output Spinning classes in the group studio.',
    },
    disciplines: ['Boxe', 'Spinning', 'Cardio'],
    certifications: { fr: [], en: [] },
    qualificationNote: {
      fr: 'Nom et certifications individuelles à confirmer par la direction FIT IN.',
      en: 'Individual coach name & credentials to be confirmed by FIT IN management.',
    },
    image: null,
    isOfficialPortrait: false,
    isPlaceholderName: true,
  },
];

export function getPublishedCoaches(): CoachProfile[] {
  return COACHES_PROFILES.filter((c) => c.publicationStatus === 'published' && !c.isPlaceholderName);
}

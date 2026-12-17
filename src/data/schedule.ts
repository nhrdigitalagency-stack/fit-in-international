import { Lang } from '../types';

export type DayKey = 'lun' | 'mar' | 'mer' | 'jeu' | 'ven' | 'sam' | 'dim';
export type ScheduleSlotStatus = 'confirmed' | 'cancelled' | 'unconfirmed';

export interface ScheduleSession {
  id: string;
  day: DayKey;
  startTime: string | null;
  endTime: string | null;
  discipline: string;
  title: Record<Lang, string>;
  coach: Record<Lang, string> | null;
  status: ScheduleSlotStatus;
  capacity?: number;
  availableSpots?: number;
  exceptionNote?: Record<Lang, string>;
}

export interface StudioDisciplineOverview {
  id: string;
  name: string;
  focus: Record<Lang, string>;
  summary: Record<Lang, string>;
}

/**
 * NOTE IMPORTANTE : Les créneaux hebdomadaires définitifs sont en cours de validation
 * avec la réception FIT IN. Tant que `SCHEDULE_CONFIRMED` vaut `false`, aucun horaire
 * précis non validé n'est présenté comme séance réservable.
 */
export const SCHEDULE_CONFIRMED = false;

export const SCHEDULE_DAYS: { key: DayKey; label: Record<Lang, string> }[] = [
  { key: 'lun', label: { fr: 'Lun', en: 'Mon' } },
  { key: 'mar', label: { fr: 'Mar', en: 'Tue' } },
  { key: 'mer', label: { fr: 'Mer', en: 'Wed' } },
  { key: 'jeu', label: { fr: 'Jeu', en: 'Thu' } },
  { key: 'ven', label: { fr: 'Ven', en: 'Fri' } },
  { key: 'sam', label: { fr: 'Sam', en: 'Sat' } },
  { key: 'dim', label: { fr: 'Dim', en: 'Sun' } },
];

export const DISCIPLINE_FILTERS = ['Tous', 'Spinning', 'Boxe', 'HIIT', 'CrossFit', 'Zumba', 'Pilates'] as const;

export const STUDIO_DISCIPLINES: StudioDisciplineOverview[] = [
  {
    id: 'spinning',
    name: 'Spinning',
    focus: { fr: 'Cardio & Endurance', en: 'Cardio & Endurance' },
    summary: {
      fr: 'Séances collectives rythmées axées sur la capacité cardiovasculaire et le travail en intervalles.',
      en: 'Rhythm-led indoor cycling sessions focused on cardiovascular capacity and interval power.',
    },
  },
  {
    id: 'boxe',
    name: 'Boxe',
    focus: { fr: 'Technique & Agilité', en: 'Technique & Agility' },
    summary: {
      fr: 'Apprentissage des gestes fondamentaux, coordination et dépense énergétique encadrée.',
      en: 'Foundational striking technique, footwork coordination and coached conditioning.',
    },
  },
  {
    id: 'hiit',
    name: 'HIIT',
    focus: { fr: 'Haute Intensité', en: 'High Intensity' },
    summary: {
      fr: 'Séquences intermittentes dynamiques calibrées pour développer tonicité et souffle.',
      en: 'Structured interval blocks built to elevate metabolic output and muscular tone.',
    },
  },
  {
    id: 'crossfit',
    name: 'CrossFit',
    focus: { fr: 'Conditionnement Fonctionnel', en: 'Functional Conditioning' },
    summary: {
      fr: 'Enchaînements polyarticulaires encadrés alliant force, mobilité et résistance.',
      en: 'Coached multi-joint workouts combining strength, mobility and work capacity.',
    },
  },
  {
    id: 'zumba',
    name: 'Zumba',
    focus: { fr: 'Rythme & Énergie', en: 'Rhythm & Energy' },
    summary: {
      fr: 'Cours collectifs chorégraphiés alliant mouvement cardiovasculaire et convivialité.',
      en: 'Choreographed group sessions blending energetic cardio with studio atmosphere.',
    },
  },
  {
    id: 'pilates',
    name: 'Pilates',
    focus: { fr: 'Gainage & Posture', en: 'Core & Posture' },
    summary: {
      fr: 'Renforcement profond, alignement postural et contrôle respiratoire tout en maîtrise.',
      en: 'Deep core strengthening, postural alignment and breath-led controlled movement.',
    },
  },
];

/**
 * Validated weekly sessions (populated when reception confirms official timetables).
 */
export const CONFIRMED_WEEKLY_SESSIONS: ScheduleSession[] = [];

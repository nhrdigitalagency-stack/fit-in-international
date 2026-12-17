import { Lang } from '../types';

export type FaqCategory = 'general' | 'services' | 'memberships' | 'booking' | 'clinic';

export interface FaqItem {
  id: string;
  num: string;
  category: FaqCategory;
  categoryLabel: Record<Lang, string>;
  question: Record<Lang, string>;
  answer: Record<Lang, string>;
}

export const FAQ_CATEGORIES: { key: 'all' | FaqCategory; label: Record<Lang, string> }[] = [
  { key: 'all', label: { fr: 'Tout', en: 'All' } },
  { key: 'general', label: { fr: 'Informations générales', en: 'General' } },
  { key: 'services', label: { fr: 'Services', en: 'Services' } },
  { key: 'memberships', label: { fr: 'Abonnements', en: 'Memberships' } },
  { key: 'booking', label: { fr: 'Réservations', en: 'Bookings' } },
  { key: 'clinic', label: { fr: 'Clinique', en: 'Clinic' } },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    num: '01',
    category: 'general',
    categoryLabel: { fr: 'Informations générales', en: 'General' },
    question: {
      fr: 'Où se situe FIT IN International et comment vous contacter ?',
      en: 'Where is FIT IN International located and how can I contact you?',
    },
    answer: {
      fr: 'FIT IN International est situé à Yaoundé, au Cameroun. Vous pouvez nous joindre directement par téléphone ou WhatsApp au +237 682 98 65 55 pour organiser une visite de nos installations.',
      en: 'FIT IN International is located in Yaoundé, Cameroon. You can reach us directly by phone or WhatsApp at +237 682 98 65 55 to schedule a tour of our facilities.',
    },
  },
  {
    id: 'faq-2',
    num: '02',
    category: 'services',
    categoryLabel: { fr: 'Services', en: 'Services' },
    question: {
      fr: 'Quels services sont inclus dans les abonnements ?',
      en: 'Which spaces are included in the memberships?',
    },
    answer: {
      fr: 'Nos abonnements sont conçus comme des packages donnant accès aux différents espaces selon la formule choisie : Gym, Sauna & Hammam, Salle de réunion et Lobby, ainsi que des avantages dédiés sur nos services complémentaires.',
      en: 'Our memberships are designed as integrated packages granting access according to your chosen plan: Gym, Sauna & Hammam, Meeting Room and Lobby, plus member benefits across our spaces.',
    },
  },
  {
    id: 'faq-3',
    num: '03',
    category: 'memberships',
    categoryLabel: { fr: 'Abonnements', en: 'Memberships' },
    question: {
      fr: 'Quelles sont les formules et frais d’inscription actuels ?',
      en: 'What are the current membership rates and registration fees?',
    },
    answer: {
      fr: 'Formule Classes : 50 000 FCFA / mois (+ 20 000 FCFA de frais d’inscription). Formule Wellness : 55 000 FCFA / mois (+ 20 000 FCFA d’inscription). Formule Premium : 90 000 FCFA / mois, 500 000 FCFA / 6 mois (semestriel) ou 900 000 FCFA / an, avec 50 000 FCFA de frais d’inscription uniques.',
      en: 'Classes plan: 50,000 FCFA / month (+ 20,000 FCFA registration). Wellness plan: 55,000 FCFA / month (+ 20,000 FCFA registration). Premium plan: 90,000 FCFA / month, 500,000 FCFA / 6 months, or 900,000 FCFA / year, with a one-time 50,000 FCFA registration fee.',
    },
  },
  {
    id: 'faq-4',
    num: '04',
    category: 'clinic',
    categoryLabel: { fr: 'Clinique', en: 'Clinic' },
    question: {
      fr: 'Quelles prestations propose la Clinique FIT IN et quelle est la remise membre ?',
      en: 'What does the FIT IN Clinic offer and how does the member discount apply?',
    },
    answer: {
      fr: 'La Clinique propose des infusions de vitamines, la vente de suppléments alimentaires et de vitamines ainsi que des procédures de blanchiment dentaire. Une remise de 10 % est accordée à nos membres selon les conditions applicables sur place.',
      en: 'The Clinic provides vitamin infusions, dietary supplements & vitamins, and teeth whitening procedures. Members receive a 10% discount subject to applicable on-site terms.',
    },
  },
  {
    id: 'faq-5',
    num: '05',
    category: 'booking',
    categoryLabel: { fr: 'Réservations', en: 'Bookings' },
    question: {
      fr: 'Comment visiter le club ou réserver la salle de réunion ?',
      en: 'How do I book a club tour or request the meeting room?',
    },
    answer: {
      fr: 'Utilisez le bouton « Devenir membre » ou « Réserver une visite » présent sur toutes les pages du site pour préparer votre demande en ligne et la transmettre instantanément à notre accueil sur WhatsApp (+237 682 98 65 55).',
      en: 'Use the "Join Now" or "Book a Visit" button available across every page to structure your request and send it instantly to our reception team on WhatsApp (+237 682 98 65 55).',
    },
  },
];

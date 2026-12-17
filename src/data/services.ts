import { Lang, ServiceUniverseId } from '../types';

export interface ServiceUniverse {
  id: ServiceUniverseId;
  num: string;
  anchor: string;
  eyebrow: Record<Lang, string>;
  title: Record<Lang, string>;
  headline: string;
  shortDesc: Record<Lang, string>;
  fullDesc: Record<Lang, string>;
  highlights: Record<Lang, string[]>;
  practicalNote: Record<Lang, string>;
  ctaLabel: Record<Lang, string>;
  image: string | null;
  secondaryImage?: string | null;
  isIllustrativePhoto: boolean;
}

export const SERVICES_UNIVERSES: ServiceUniverse[] = [
  {
    id: 'fitness',
    num: '01',
    anchor: 'fitness',
    eyebrow: { fr: 'FITNESS · 1ER ÉTAGE', en: 'FITNESS · 1ST FLOOR' },
    title: { fr: 'Fitness & Musculation', en: 'Fitness & Strength' },
    headline: 'BUILT FOR REAL PROGRESS.',
    shortDesc: {
      fr: 'Plateau de musculation, cardio et cours collectifs encadrés : Spinning, Boxe, HIIT, CrossFit, Zumba et Pilates.',
      en: 'Strength & cardio training floor plus coached group classes: Spinning, Boxing, HIIT, CrossFit, Zumba & Pilates.',
    },
    fullDesc: {
      fr: 'Installé à Yaoundé, l’espace Fitness réunit appareils de musculation guidés et charges libres, zone cardio complète et studios dédiés aux séances collectives encadrées.',
      en: 'Located in Yaoundé, our Fitness universe combines resistance machines, free weights, cardio stations and dedicated group coaching studios.',
    },
    highlights: {
      fr: [
        'Plateau musculation et zone cardio au 1er étage',
        'Cours collectifs : Spinning, Boxe, HIIT, CrossFit, Zumba, Pilates',
        'Encadrement sportif sur le plateau selon les horaires du club',
        'Accès vestiaires et casiers membres',
      ],
      en: [
        '1st-floor strength floor & full cardio zone',
        'Group disciplines: Spinning, Boxing, HIIT, CrossFit, Zumba, Pilates',
        'On-floor coaching support during club operating hours',
        'Member changing suites and lockers',
      ],
    },
    practicalNote: {
      fr: 'Horaires d’accueil confirmés par la réception FIT IN (Yaoundé)',
      en: 'Club hours confirmed directly with FIT IN reception (Yaoundé)',
    },
    ctaLabel: { fr: 'Réserver une visite', en: 'Book a Visit' },
    image: '/images/facilities/fit-in-international-gym-yaounde.webp',
    secondaryImage: null,
    isIllustrativePhoto: true,
  },
  {
    id: 'wellness',
    num: '02',
    anchor: 'wellness',
    eyebrow: { fr: 'WELLNESS & RÉCUPÉRATION', en: 'WELLNESS & RECOVERY' },
    title: { fr: 'Sauna & Hammam', en: 'Sauna & Hammam' },
    headline: 'RESET. RECOVER. RECONNECT.',
    shortDesc: {
      fr: 'Espaces sauna et hammam séparés conçus pour la détente et la récupération après l’effort.',
      en: 'Separate Sauna and Hammam suites designed for quiet heat relaxation and post-training recovery.',
    },
    fullDesc: {
      fr: 'Pensé comme une parenthèse apaisante à l’abri de l’agitation urbaine, l’espace Wellness propose un sauna et un hammam séparés pour accompagner votre récupération physique et mentale.',
      en: 'Conceived as a calm sanctuary away from urban noise, the Wellness wing features separate Sauna and Hammam suites to support post-workout decompression and comfort.',
    },
    highlights: {
      fr: [
        'Sauna en bois et chaleur sèche',
        'Hammam vapeur séparé dans un cadre apaisant',
        'Inclus en illimité dans les formules Wellness et Premium',
        'Créneaux calmes accessibles selon la fréquentation du club',
      ],
      en: [
        'Dry-heat wooden Sauna suite',
        'Separate steam Hammam in a calm atmosphere',
        'Unlimited access included in Wellness and Premium plans',
        'Quiet evening and weekend relaxation hours',
      ],
    },
    practicalNote: {
      fr: 'Accès inclus selon formule Wellness ou Premium. Serviette recommandée.',
      en: 'Included with Wellness or Premium plans. Towel recommended.',
    },
    ctaLabel: { fr: 'Réserver une expérience Wellness', en: 'Book Wellness Experience' },
    image: '/images/facilities/sauna-hammam-fit-in-yaounde.webp',
    isIllustrativePhoto: true,
  },
  {
    id: 'clinique',
    num: '03',
    anchor: 'clinique',
    eyebrow: { fr: 'SANTÉ & VITALITÉ · -10 % MEMBRES', en: 'CARE & VITALITY · -10% MEMBERS' },
    title: { fr: 'Clinique FIT IN', en: 'FIT IN Clinic' },
    headline: 'WELLNESS MEETS CARE.',
    shortDesc: {
      fr: 'Infusions de vitamines, suppléments alimentaires & vitamines, et procédures de blanchiment dentaire.',
      en: 'Vitamin infusions, dietary supplements & vitamins, and supervised teeth whitening procedures.',
    },
    fullDesc: {
      fr: 'Intégrée au club à Yaoundé, la Clinique propose trois prestations ciblées dans un environnement accueillant et discret, avec une remise membre de 10 % sous réserve des conditions applicables.',
      en: 'Integrated within our Yaoundé club, the Clinic offers three focused vitality and aesthetic services in a calm, discreet environment, with a 10% member privilege subject to applicable terms.',
    },
    highlights: {
      fr: [
        'Infusions de vitamines — prise en charge et protocole présentés sur place avant toute séance',
        'Suppléments alimentaires & vitamines — conseil et vente au comptoir de la clinique',
        'Blanchiment dentaire — procédures réalisées avec information préalable sur les précautions d’usage',
        'Remise membre de 10 % accordée aux abonnés FIT IN (conditions confirmées en réception)',
      ],
      en: [
        'Vitamin infusions — clear briefing and protocol review on site prior to each session',
        'Dietary supplements & vitamins — on-site guidance and curated counter selection',
        'Teeth whitening — aesthetic procedures paired with clear suitability precautions',
        '10% member discount for active FIT IN members (subject to on-site verification)',
      ],
    },
    practicalNote: {
      fr: 'Sur rendez-vous. Aucune donnée médicale sensible n’est collectée en ligne ; l’échange initial se fait avec nos équipes sur place ou par téléphone.',
      en: 'By appointment. No sensitive medical details are collected online; initial suitability is reviewed directly with our team.',
    },
    ctaLabel: { fr: 'Prendre rendez-vous Clinique', en: 'Book Clinic Consultation' },
    // Pending official Clinic photography (never substitute unrelated coach portraits)
    image: null,
    isIllustrativePhoto: true,
  },
  {
    id: 'coffee-shop',
    num: '04',
    anchor: 'coffee-shop',
    eyebrow: { fr: 'LIFESTYLE & CONVIVIALITÉ', en: 'LIFESTYLE & LOUNGE' },
    title: { fr: 'Coffee Shop & Lobby', en: 'Coffee Shop & Lobby' },
    headline: 'MORE THAN A COFFEE BREAK.',
    shortDesc: {
      fr: 'Boissons signatures, pause saine au Coffee Shop et salon Lobby confortable pour échanger ou travailler.',
      en: 'Signature beverages, healthy Coffee Shop refreshments and a private Lobby lounge for conversation or work.',
    },
    fullDesc: {
      fr: 'Prolongez votre séance dans notre Coffee Shop et le Lobby du club : un cadre calme à Yaoundé pour récupérer, partager un moment ou organiser un rendez-vous informel.',
      en: 'Extend your session at our Coffee Shop and Club Lobby: a composed setting in Yaoundé to refuel, unwind, or host informal meetings.',
    },
    highlights: {
      fr: [
        'Boissons chaudes, rafraîchissements et options coffee shop disponibles sur place',
        'Lobby confortable inclus dans nos abonnements comme package complet',
        'Espace calme propice aux échanges et au networking',
      ],
      en: [
        'Hot drinks, refreshments and coffee shop selections available on site',
        'Comfortable Lobby lounge included in our all-access packages',
        'Quiet atmosphere suited for casual meetings and networking',
      ],
    },
    practicalNote: {
      fr: 'Carte détaillée consultable directement au comptoir du club.',
      en: 'Full seasonal menu available directly at the club counter.',
    },
    ctaLabel: { fr: 'Découvrir l’expérience', en: 'Explore Lounge Access' },
    image: '/images/facilities/coffee-shop-fit-in-yaounde.webp',
    isIllustrativePhoto: false,
  },
  {
    id: 'salle-de-reunion',
    num: '05',
    anchor: 'salle-de-reunion',
    eyebrow: { fr: 'ESPACE PROFESSIONNEL · 7 PLACES', en: 'BUSINESS SPACE · 7 SEATS' },
    title: { fr: 'Salle de réunion', en: 'Meeting Room' },
    headline: 'WHERE GREAT IDEAS MEET.',
    shortDesc: {
      fr: 'Espace professionnel calme et équipé au sein du club pour vos réunions d’équipe et entretiens.',
      en: 'Quiet, equipped boardroom inside the club for executive sessions, briefings and client meetings.',
    },
    fullDesc: {
      fr: 'Conçue pour concilier rythme professionnel et bien-être sur un même lieu, la salle de réunion de FIT IN permet de tenir vos comités, visioconférences ou rendez-vous confidentiels avant ou après votre entraînement.',
      en: 'Built to unite business focus and personal wellness under one roof, FIT IN’s meeting room lets you hold executive briefings, calls or client sessions before or after training.',
    },
    highlights: {
      fr: [
        'Espace professionnel dédié aux réunions et entretiens',
        'Accès inclus selon votre formule (Classes : 2×/mois, Wellness : 1×/semaine, Premium : accès inclus selon disponibilité)',
        'Proximité immédiate du Lobby et du Coffee Shop',
        'Accueil organisé avec notre réception à Yaoundé',
      ],
      en: [
        'Dedicated professional boardroom for briefings and meetings',
        'Access tiers by membership (Classes: 2×/mo, Wellness: 1×/wk, Premium: included subject to booking)',
        'Direct proximity to the Lobby and Coffee Shop',
        'Reception-coordinated access at our Yaoundé club',
      ],
    },
    practicalNote: {
      fr: 'Réservation préalable requise ; la capacité et la disponibilité du créneau sont confirmées par l’accueil FIT IN.',
      en: 'Advance reservation required; room capacity and slot availability are confirmed directly by our reception desk.',
    },
    ctaLabel: { fr: 'Demander une disponibilité', en: 'Request Availability' },
    // Pending official Meeting Room photography (never substitute unrelated boxing portraits)
    image: null,
    isIllustrativePhoto: true,
  },
];

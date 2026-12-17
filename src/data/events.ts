import { Lang } from '../types';

export type EventStatus = 'upcoming' | 'ongoing' | 'past' | 'cancelled' | 'tbd';
export type RegistrationStatus = 'open' | 'closed' | 'info_only';
export type PublicationStatus = 'published' | 'draft' | 'tbd';

export interface ClubEvent {
  id: string;
  featured?: boolean;
  /** ISO-8601 timestamp with offset (Africa/Douala UTC+1) or null if unconfirmed. */
  startsAt: string | null;
  /** ISO-8601 end timestamp if explicitly confirmed; never invented. */
  endsAt: string | null;
  hasConfirmedTime: boolean;
  registrationOpensAt: string | null;
  registrationClosesAt: string | null;
  publicationStatus: PublicationStatus;
  cancelledAt: string | null;
  manualRegistrationClosed?: boolean;
  registrationMode: RegistrationStatus;
  timezone: 'Africa/Douala';
  dateDisplay: Record<Lang, string>;
  dayMonumental: string;
  monthYear: Record<Lang, string>;
  timeDisplay: Record<Lang, string>;
  category: Record<Lang, string>;
  title: string;
  location: Record<Lang, string>;
  shortDesc: Record<Lang, string>;
  fullDesc: Record<Lang, string>;
  program: Record<Lang, string[]>;
  conditions: Record<Lang, string>;
  priceNote: Record<Lang, string>;
  image: string | null;
  hasGalleryPhotos: boolean;
}

export interface ComputedEventState {
  status: EventStatus;
  registrationStatus: RegistrationStatus;
  canRegister: boolean;
}

function getDateKeyInTimezone(date: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  const year = parts.find((p) => p.type === 'year')?.value ?? '0000';
  const month = parts.find((p) => p.type === 'month')?.value ?? '01';
  const day = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${year}-${month}-${day}`;
}

/**
 * Computes event lifecycle and registration availability deterministically
 * against Africa/Douala timezone without inventing missing end times.
 */
export function computeEventTemporalState(
  event: ClubEvent,
  now: Date = new Date(),
): ComputedEventState {
  if (event.cancelledAt) {
    const cancelledDate = new Date(event.cancelledAt);
    if (!Number.isNaN(cancelledDate.getTime()) && now >= cancelledDate) {
      return { status: 'cancelled', registrationStatus: 'closed', canRegister: false };
    }
  }

  if (event.publicationStatus === 'tbd' || !event.startsAt) {
    return {
      status: 'tbd',
      registrationStatus: event.manualRegistrationClosed ? 'closed' : 'info_only',
      canRegister: false,
    };
  }

  const startDate = new Date(event.startsAt);
  if (Number.isNaN(startDate.getTime())) {
    return { status: 'tbd', registrationStatus: 'info_only', canRegister: false };
  }

  let status: EventStatus;
  if (event.endsAt) {
    const endDate = new Date(event.endsAt);
    if (now < startDate) {
      status = 'upcoming';
    } else if (!Number.isNaN(endDate.getTime()) && now <= endDate) {
      status = 'ongoing';
    } else {
      status = 'past';
    }
  } else {
    const nowDay = getDateKeyInTimezone(now, event.timezone);
    const eventDay = getDateKeyInTimezone(startDate, event.timezone);
    if (nowDay < eventDay) {
      status = 'upcoming';
    } else if (nowDay === eventDay) {
      status = 'ongoing';
    } else {
      status = 'past';
    }
  }

  if (status === 'past') {
    return { status: 'past', registrationStatus: 'closed', canRegister: false };
  }

  if (event.manualRegistrationClosed || event.registrationMode === 'closed') {
    return { status, registrationStatus: 'closed', canRegister: false };
  }

  if (event.registrationOpensAt) {
    const opens = new Date(event.registrationOpensAt);
    if (!Number.isNaN(opens.getTime()) && now < opens) {
      return { status, registrationStatus: 'closed', canRegister: false };
    }
  }

  if (event.registrationClosesAt) {
    const closes = new Date(event.registrationClosesAt);
    if (!Number.isNaN(closes.getTime()) && now > closes) {
      return { status, registrationStatus: 'closed', canRegister: false };
    }
  }

  return {
    status,
    registrationStatus: event.registrationMode,
    canRegister: event.registrationMode === 'open' || event.registrationMode === 'info_only',
  };
}

export const CLUB_EVENTS: ClubEvent[] = [
  {
    id: 'blue-motion-2026',
    featured: true,
    startsAt: '2026-11-25T00:00:00+01:00',
    endsAt: null,
    hasConfirmedTime: false,
    registrationOpensAt: null,
    registrationClosesAt: null,
    publicationStatus: 'published',
    cancelledAt: null,
    registrationMode: 'open',
    timezone: 'Africa/Douala',
    dateDisplay: { fr: '25 Novembre 2026', en: 'November 25, 2026' },
    dayMonumental: '25',
    monthYear: { fr: 'NOV · 2026', en: 'NOV · 2026' },
    timeDisplay: {
      fr: 'Édition du 25 novembre 2026 (horaires archivés)',
      en: 'November 25, 2026 edition (archived schedule)',
    },
    category: {
      fr: 'SANTÉ & COMMUNAUTÉ · NOVEMBRE BLEU',
      en: 'HEALTH & COMMUNITY · BLUE NOVEMBER',
    },
    title: 'Blue Motion',
    location: {
      fr: 'FIT IN International — Golf Bastos · Mont Fébé, Yaoundé',
      en: 'FIT IN International — Golf Bastos · Mont Fébé, Yaoundé',
    },
    shortDesc: {
      fr: 'Édition 2026 de sensibilisation à la santé masculine, mobilité active et cohésion communautaire.',
      en: '2026 edition dedicated to men’s preventive health awareness, active mobility and community solidarity.',
    },
    fullDesc: {
      fr: 'Blue Motion a rassemblé membres, partenaires et invités autour de séances collectives dynamiques et d’un temps de sensibilisation santé dans l’esprit FIT IN International.',
      en: 'Blue Motion brought together members, partners and guests around group training energy and preventive health awareness in the signature FIT IN spirit.',
    },
    program: {
      fr: [
        'Accueil des participants au Lobby FIT IN',
        'Séance collective thématique encadrée par l’équipe',
        'Moment d’échange communautaire et rafraîchissements au Coffee Shop',
      ],
      en: [
        'Participant welcome at the FIT IN Lobby',
        'Themed group training session led by our coaching team',
        'Community gathering & Coffee Shop refreshments',
      ],
    },
    conditions: {
      fr: 'Édition passée — inscriptions closes. Contactez l’accueil pour les prochaines éditions.',
      en: 'Past edition — registration closed. Contact reception for upcoming editions.',
    },
    priceNote: {
      fr: 'Édition clôturée.',
      en: 'Edition concluded.',
    },
    image: '/images/facilities/blue-motion-fit-in-yaounde.webp',
    hasGalleryPhotos: true,
  },
  {
    id: 'pink-takeover-2026',
    startsAt: '2026-10-21T00:00:00+01:00',
    endsAt: null,
    hasConfirmedTime: false,
    registrationOpensAt: null,
    registrationClosesAt: null,
    publicationStatus: 'published',
    cancelledAt: null,
    registrationMode: 'info_only',
    timezone: 'Africa/Douala',
    dateDisplay: { fr: '21 Octobre 2026', en: 'October 21, 2026' },
    dayMonumental: '21',
    monthYear: { fr: 'OCT · 2026', en: 'OCT · 2026' },
    timeDisplay: {
      fr: 'Édition du 21 octobre 2026 (horaires archivés)',
      en: 'October 21, 2026 edition (archived schedule)',
    },
    category: { fr: 'OCTOBRE ROSE · SOLIDARITÉ', en: 'PINK OCTOBER · AWARENESS' },
    title: 'The Pink Takeover',
    location: {
      fr: 'FIT IN International — Golf Bastos · Mont Fébé, Yaoundé',
      en: 'FIT IN International — Golf Bastos · Mont Fébé, Yaoundé',
    },
    shortDesc: {
      fr: 'Édition 2026 dédiée à Octobre Rose : mobilisation sportive, sensibilisation et rencontre communautaire au club.',
      en: '2026 Pink October edition uniting movement, awareness and community solidarity at the club.',
    },
    fullDesc: {
      fr: 'The Pink Takeover met en lumière la sensibilisation Octobre Rose à travers une journée conviviale et sportive ouverte aux échanges au sein de l’établissement.',
      en: 'The Pink Takeover spotlighted Pink October awareness through an energizing and supportive day at FIT IN International.',
    },
    program: {
      fr: [
        'Mobilisation communautaire Octobre Rose au sein du club',
        'Renseignements sur les prochaines éditions auprès de la réception FIT IN',
      ],
      en: [
        'Pink October community awareness gathering at the club',
        'Inquiries for upcoming editions available through FIT IN reception',
      ],
    },
    conditions: {
      fr: 'Édition passée — inscriptions closes. Photographies officielles en attente de publication.',
      en: 'Past edition — registration closed. Official photography pending release.',
    },
    priceNote: {
      fr: 'Édition clôturée.',
      en: 'Edition concluded.',
    },
    image: null,
    hasGalleryPhotos: false,
  },
];

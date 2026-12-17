import { Lang } from '../types';

export interface GeoCoordinates {
  latitude: number;
  longitude: number;
}

export interface ContactConfiguration {
  brandName: string;
  phoneDisplay: string;
  phoneHref: string;
  whatsappNumber: string;
  whatsappHref: string;
  website: string;
  neighborhood: string;
  city: string;
  country: Record<Lang, string>;
  streetAddress: string | null;
  coordinates: GeoCoordinates | null;
  isLocationVerifiedForMap: boolean;
  mapsOfficialUrl: string;
  googleBusinessProfileUrl: string | null;
  officialEmail: string | null;
  openingHours: Record<Lang, string> | null;
  location: Record<Lang, string>;
  addressVerificationNote: Record<Lang, string>;
  hours: Record<Lang, string>;
  socials: readonly { label: string; href: string }[];
}

export const CONTACT_INFO: ContactConfiguration = {
  brandName: 'FIT IN INTERNATIONAL',
  phoneDisplay: '+237 682 98 65 55',
  phoneHref: 'tel:+237682986555',
  whatsappNumber: '237682986555',
  whatsappHref: 'https://wa.me/237682986555',
  website: 'https://fitininternational.com/',
  neighborhood: 'Golf Bastos · Mont Fébé',
  city: 'Yaoundé',
  country: {
    fr: 'Cameroun',
    en: 'Cameroon',
  },
  // Exact street number & GPS coordinates remain null until confirmed by client sign-off.
  streetAddress: null,
  coordinates: null,
  isLocationVerifiedForMap: false,
  // Official Google Maps place link referenced on fitininternational.com
  mapsOfficialUrl:
    'https://www.google.com/maps?q=FIT+IN+FITNESS+CLUB,+Mont+F%C3%A9b%C3%A9,+Bastos,+Route,+Yaound%C3%A9,+Cameroon&ftid=0x108bcfb2c7602d6f:0x991a276b71dc95',
  googleBusinessProfileUrl: null,
  officialEmail: null,
  openingHours: null,
  location: {
    fr: 'Golf Bastos · Mont Fébé, Yaoundé, Cameroun',
    en: 'Golf Bastos · Mont Fébé, Yaoundé, Cameroon',
  },
  addressVerificationNote: {
    fr: 'Golf Bastos · Mont Fébé, Yaoundé — point d’accès exact confirmé par la réception lors de votre prise de rendez-vous.',
    en: 'Golf Bastos · Mont Fébé, Yaoundé — exact entrance directions confirmed by reception upon booking.',
  },
  hours: {
    fr: 'Horaires d’ouverture officiels confirmés directement par la réception FIT IN (+237 682 98 65 55)',
    en: 'Official club operating hours confirmed directly by FIT IN reception (+237 682 98 65 55)',
  },
  socials: [
    {
      label: 'Facebook',
      href: 'https://www.facebook.com/fitininternational/',
    },
    {
      label: 'Instagram',
      href: 'https://www.instagram.com/fitinwellness/',
    },
    {
      label: 'TikTok',
      href: 'https://www.tiktok.com/@fit.in11',
    },
  ],
};

export function getPageWhatsappMessage(pathname: string, lang: Lang): string {
  const prefix = lang === 'fr' ? 'Bonjour FIT IN International,' : 'Hello FIT IN International,';
  if (pathname.includes('/services')) {
    return `${prefix} ${
      lang === 'fr'
        ? 'je souhaite des informations sur vos services (Fitness, Wellness, Clinique, Coffee Shop ou Salle de réunion).'
        : 'I would like information about your services (Fitness, Wellness, Clinic, Coffee Shop or Meeting Room).'
    }`;
  }
  if (pathname.includes('/evenements') || pathname.includes('/events')) {
    return `${prefix} ${
      lang === 'fr'
        ? 'je souhaite obtenir des informations sur vos événements et prochaines éditions.'
        : 'I would like information about your events and upcoming editions.'
    }`;
  }
  if (pathname.includes('/galerie') || pathname.includes('/gallery')) {
    return `${prefix} ${
      lang === 'fr'
        ? 'je souhaite organiser une visite de vos espaces.'
        : 'I would like to schedule a tour of your spaces.'
    }`;
  }
  return `${prefix} ${
    lang === 'fr'
      ? 'je souhaite visiter vos installations ou obtenir des renseignements sur un abonnement.'
      : 'I would like to visit your facilities or inquire about a membership.'
  }`;
}

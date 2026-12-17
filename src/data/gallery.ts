import { MEDIA_ASSETS } from '../config/media';
import { LocalizedText } from '../types';

const categoryLabels = {
  all: { fr: 'Tout', en: 'All' },
  club: { fr: 'Le club', en: 'The club' },
  fitness: { fr: 'Fitness', en: 'Fitness' },
  wellness: { fr: 'Sauna & Hammam', en: 'Sauna & Hammam' },
  'coffee-shop': { fr: 'Coffee Shop & Lobby', en: 'Coffee Shop & Lobby' },
  'salle-de-reunion': { fr: 'Salle de réunion', en: 'Meeting Room' },
  evenements: { fr: 'Événements', en: 'Events' },
};

export type GalleryCategory = keyof typeof categoryLabels;

export interface GalleryMediaItem {
  id: string;
  category: Exclude<GalleryCategory, 'all'>;
  categoryLabel: LocalizedText;
  title: LocalizedText;
  caption: LocalizedText;
  src: string;
  aspect: 'portrait' | 'landscape';
}

const categoryOrder: GalleryCategory[] = [
  'all', 'club', 'fitness', 'wellness', 'coffee-shop', 'salle-de-reunion', 'evenements',
];

export const GALLERY_CATEGORIES = categoryOrder.map((key) => ({ key, label: categoryLabels[key] }));

const photos: Omit<GalleryMediaItem, 'categoryLabel'>[] = [
  {
    id: 'club-facade',
    category: 'club',
    title: { fr: 'FIT IN International à Yaoundé', en: 'FIT IN International in Yaoundé' },
    caption: { fr: 'La façade du club à Golf Bastos.', en: 'The club exterior in Golf Bastos.' },
    src: MEDIA_ASSETS.about.mainImage,
    aspect: 'portrait',
  },
  {
    id: 'gal-blue-motion',
    category: 'evenements',
    title: { fr: 'Blue Motion · Novembre Bleu', en: 'Blue Motion · Blue November' },
    caption: { fr: 'Photo de groupe des participants à Blue Motion.', en: 'Group photo of Blue Motion participants.' },
    src: MEDIA_ASSETS.events.blueMotion,
    aspect: 'landscape',
  },
  {
    id: 'wellness-sauna',
    category: 'wellness',
    title: { fr: 'Le sauna', en: 'The sauna' },
    caption: { fr: 'Les banquettes en bois de l’espace sauna.', en: 'The wooden benches inside the sauna.' },
    src: MEDIA_ASSETS.facilities.wellnessSauna,
    aspect: 'portrait',
  },
  {
    id: 'pink-takeover',
    category: 'evenements',
    title: { fr: 'The Pink Takeover · Octobre Rose', en: 'The Pink Takeover · Pink October' },
    caption: { fr: 'L’arche rose à l’entrée de l’événement.', en: 'The pink balloon arch at the event entrance.' },
    src: MEDIA_ASSETS.events.pinkTakeover,
    aspect: 'landscape',
  },
  {
    id: 'fitness-floor',
    category: 'fitness',
    title: { fr: 'Le plateau fitness', en: 'The fitness floor' },
    caption: { fr: 'La zone d’entraînement et ses équipements, côté baies vitrées.', en: 'Training equipment beside the club’s large windows.' },
    src: MEDIA_ASSETS.facilities.gymFloor,
    aspect: 'portrait',
  },
  {
    id: 'club-lobby',
    category: 'coffee-shop',
    title: { fr: 'Le Lobby', en: 'The lobby' },
    caption: { fr: 'Les fauteuils et tables du salon du club.', en: 'The club lounge with armchairs and tables.' },
    src: MEDIA_ASSETS.facilities.lounge,
    aspect: 'portrait',
  },
  {
    id: 'meeting-room',
    category: 'salle-de-reunion',
    title: { fr: 'La salle de réunion', en: 'The meeting room' },
    caption: { fr: 'La table de réunion et ses fauteuils.', en: 'The meeting table and its chairs.' },
    src: MEDIA_ASSETS.facilities.meetingRoom,
    aspect: 'portrait',
  },
  {
    id: 'fitness-track',
    category: 'fitness',
    title: { fr: 'La piste d’entraînement', en: 'The training track' },
    caption: { fr: 'La piste de gazon au milieu du plateau fitness.', en: 'The turf track through the middle of the fitness floor.' },
    src: '/images/facilities/piste-entrainement-yaounde.webp',
    aspect: 'portrait',
  },
  {
    id: 'wellness-hammam',
    category: 'wellness',
    title: { fr: 'Le hammam', en: 'The hammam' },
    caption: { fr: 'La banquette carrelée de l’espace vapeur.', en: 'The tiled bench in the steam room.' },
    src: '/images/facilities/hammam-fit-in-yaounde.webp',
    aspect: 'portrait',
  },
  {
    id: 'blue-motion-spinning',
    category: 'evenements',
    title: { fr: 'Spinning à Blue Motion', en: 'Spinning at Blue Motion' },
    caption: { fr: 'Les participants en mouvement sur les vélos.', en: 'Participants riding stationary bikes together.' },
    src: '/images/events/blue-motion-spinning.webp',
    aspect: 'landscape',
  },
  {
    id: 'pink-takeover-talk',
    category: 'evenements',
    title: { fr: 'Échanges pendant Octobre Rose', en: 'Discussion during Pink October' },
    caption: { fr: 'Le public réuni pour un temps de sensibilisation.', en: 'Attendees gathered for an awareness session.' },
    src: '/images/events/pink-takeover-echanges.webp',
    aspect: 'landscape',
  },
  {
    id: 'fitness-cardio',
    category: 'fitness',
    title: { fr: 'L’espace cardio', en: 'The cardio area' },
    caption: { fr: 'Une rangée de machines cardio le long des fenêtres.', en: 'A row of cardio machines along the windows.' },
    src: '/images/facilities/espace-cardio-yaounde.webp',
    aspect: 'portrait',
  },
  {
    id: 'fitness-dumbbells',
    category: 'fitness',
    title: { fr: 'Les haltères', en: 'The dumbbells' },
    caption: { fr: 'Les charges libres du plateau de musculation.', en: 'Free weights on the strength floor.' },
    src: '/images/facilities/halteres-fit-in-yaounde.webp',
    aspect: 'portrait',
  },
  {
    id: 'coffee-drink',
    category: 'coffee-shop',
    title: { fr: 'Une boisson au Coffee Shop', en: 'A drink at the Coffee Shop' },
    caption: { fr: 'L’une des boissons servies au club.', en: 'One of the drinks served at the club.' },
    src: MEDIA_ASSETS.facilities.coffeeShop,
    aspect: 'portrait',
  },
  {
    id: 'coffee-food',
    category: 'coffee-shop',
    title: { fr: 'Une assiette au Coffee Shop', en: 'A dish at the Coffee Shop' },
    caption: { fr: 'Une salade servie au Coffee Shop du club.', en: 'A salad served at the club’s Coffee Shop.' },
    src: '/images/facilities/assiette-coffee-shop-yaounde.webp',
    aspect: 'portrait',
  },
  {
    id: 'lounge-seating',
    category: 'coffee-shop',
    title: { fr: 'Le salon de détente', en: 'The relaxation lounge' },
    caption: { fr: 'Les fauteuils du salon au pied des grandes fenêtres.', en: 'Lounge chairs beside the tall windows.' },
    src: '/images/facilities/salon-detente-yaounde.webp',
    aspect: 'portrait',
  },
  {
    id: 'meeting-table',
    category: 'salle-de-reunion',
    title: { fr: 'Autour de la table de réunion', en: 'Around the meeting table' },
    caption: { fr: 'Vue de la salle depuis le bout de la table.', en: 'A view of the room from the end of the table.' },
    src: '/images/facilities/table-reunion-yaounde.webp',
    aspect: 'portrait',
  },
  {
    id: 'blue-motion-awareness',
    category: 'evenements',
    title: { fr: 'Sensibilisation Novembre Bleu', en: 'Blue November awareness session' },
    caption: { fr: 'Le public réuni au club pendant Blue Motion.', en: 'Attendees gathered at the club during Blue Motion.' },
    src: '/images/events/blue-motion-sensibilisation.webp',
    aspect: 'landscape',
  },
  {
    id: 'blue-motion-group',
    category: 'evenements',
    title: { fr: 'Séance collective Blue Motion', en: 'Blue Motion group workout' },
    caption: { fr: 'Les participants s’entraînent ensemble sur le plateau fitness.', en: 'Participants exercising together on the fitness floor.' },
    src: '/images/events/blue-motion-activite-collective.webp',
    aspect: 'landscape',
  },
  {
    id: 'pink-takeover-portraits',
    category: 'evenements',
    title: { fr: 'Portraits à The Pink Takeover', en: 'Portraits at The Pink Takeover' },
    caption: { fr: 'Deux participantes posent devant le décor rose.', en: 'Two attendees pose in front of the pink backdrop.' },
    src: '/images/events/pink-takeover-participantes.webp',
    aspect: 'landscape',
  },
  {
    id: 'pink-takeover-gathering',
    category: 'evenements',
    title: { fr: 'Le club pendant Octobre Rose', en: 'The club during Pink October' },
    caption: { fr: 'Les invités échangent dans le Lobby du club.', en: 'Guests talk together in the club lobby.' },
    src: '/images/events/pink-takeover-accueil.webp',
    aspect: 'landscape',
  },
];

export const GALLERY_ITEMS: GalleryMediaItem[] = photos.map((photo) => ({
  ...photo,
  categoryLabel: categoryLabels[photo.category],
}));

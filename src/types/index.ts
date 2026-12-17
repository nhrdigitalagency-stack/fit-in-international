export type Lang = 'fr' | 'en';
export type Theme = 'light' | 'dark';

export type LocalizedText = {
  fr: string;
  en: string;
};

export type BillingPeriod = 'monthly' | 'semiannual' | 'annual';

export type ServiceUniverseId =
  | 'fitness'
  | 'wellness'
  | 'clinique'
  | 'coffee-shop'
  | 'salle-de-reunion';

export type BookingRequestType =
  | 'visite'
  | 'fitness'
  | 'wellness'
  | 'clinique'
  | 'salle-de-reunion'
  | 'abonnement'
  | 'evenement';

export interface BookingContext {
  type: BookingRequestType;
  presetLabel?: string;
  planId?: 'classes' | 'premium' | 'wellness';
  billingPeriod?: BillingPeriod;
  isExistingMember?: boolean;
  totalEstimateFcfa?: number;
  eventTitle?: string;
}

import { BillingPeriod, Lang } from '../types';

export type RenewalRegistrationPolicy = 'waived_verified' | 'confirm_with_reception';

export interface MembershipPlan {
  id: 'classes' | 'wellness' | 'premium';
  name: string;
  kicker: Record<Lang, string>;
  monthlyPrice: number;
  semiannualPrice?: number;
  annualPrice?: number;
  registrationFee: number;
  renewalRegistrationPolicy: RenewalRegistrationPolicy;
  featured?: boolean;
  features: Record<Lang, string[]>;
  cta: Record<Lang, string>;
}

export const MEMBERSHIP_PLANS: MembershipPlan[] = [
  {
    id: 'classes',
    name: 'Classes',
    kicker: { fr: 'MODULE COURS', en: 'CLASSES MODULE' },
    monthlyPrice: 50000,
    registrationFee: 20000,
    renewalRegistrationPolicy: 'confirm_with_reception',
    features: {
      fr: [
        'Accès aux cours collectifs encadrés',
        'Salle de réunion (2× / mois)',
        'Événements communautaires FIT IN',
        '1 pass invité / mois',
        'Frais d’inscription : 20 000 FCFA',
      ],
      en: [
        'Coached group studio classes',
        'Meeting room access (2× / month)',
        'FIT IN community events',
        '1 guest pass / month',
        'Registration fee: 20,000 FCFA',
      ],
    },
    cta: { fr: 'Choisir Classes', en: 'Select Classes' },
  },
  {
    id: 'premium',
    name: 'Premium',
    kicker: { fr: 'ALL-INCLUSIVE · PHARE', en: 'ALL-INCLUSIVE · POPULAR' },
    monthlyPrice: 90000,
    semiannualPrice: 500000,
    annualPrice: 900000,
    registrationFee: 50000,
    renewalRegistrationPolicy: 'waived_verified',
    featured: true,
    features: {
      fr: [
        'Accès complet Gym (musculation & cardio)',
        'Sauna & Hammam séparés en illimité',
        'Cours collectifs illimités',
        'Salle de réunion & Lobby inclus',
        'Remise de 10 % à la Clinique FIT IN*',
        'Frais d’inscription uniques : 50 000 FCFA',
      ],
      en: [
        'Full Gym floor (strength & cardio)',
        'Unlimited separate Sauna & Hammam',
        'Unlimited group classes',
        'Meeting room & Lobby access included',
        '10% discount at the FIT IN Clinic*',
        'One-time registration fee: 50,000 FCFA',
      ],
    },
    cta: { fr: 'Choisir Premium', en: 'Select Premium' },
  },
  {
    id: 'wellness',
    name: 'Wellness',
    kicker: { fr: 'MODULE BIEN-ÊTRE', en: 'WELLNESS MODULE' },
    monthlyPrice: 55000,
    registrationFee: 20000,
    renewalRegistrationPolicy: 'confirm_with_reception',
    features: {
      fr: [
        'Accès Sauna illimité',
        'Accès Hammam illimité',
        'Salle de réunion (1× / semaine)',
        'Événements communautaires FIT IN',
        'Frais d’inscription : 20 000 FCFA',
      ],
      en: [
        'Unlimited Sauna access',
        'Unlimited Hammam access',
        'Meeting room access (1× / week)',
        'FIT IN community events',
        'Registration fee: 20,000 FCFA',
      ],
    },
    cta: { fr: 'Choisir Wellness', en: 'Select Wellness' },
  },
];

export function resolvePlanPrice(
  plan: MembershipPlan,
  period: BillingPeriod,
): { amount: number | null; unitLabel: Record<Lang, string> } {
  if (period === 'monthly') {
    return {
      amount: plan.monthlyPrice,
      unitLabel: { fr: '/ mois', en: '/ month' },
    };
  }
  if (period === 'semiannual') {
    return {
      amount: plan.semiannualPrice ?? null,
      unitLabel: { fr: '/ 6 mois', en: '/ 6 months' },
    };
  }
  return {
    amount: plan.annualPrice ?? null,
    unitLabel: { fr: '/ an', en: '/ year' },
  };
}

export interface MembershipEstimate {
  baseAmount: number | null;
  registrationFee: number | null;
  totalAmount: number | null;
  renewalRequiresConfirmation: boolean;
}

/**
 * Computes day-1 or renewal totals strictly from verified FIT IN rates.
 * For Classes & Wellness renewals, registration fee exemption is NOT assumed
 * automatically without reception confirmation (`renewalRequiresConfirmation: true`).
 */
export function calculateMembershipEstimate(
  plan: MembershipPlan,
  period: BillingPeriod,
  isExistingMember: boolean,
): MembershipEstimate {
  const { amount: baseAmount } = resolvePlanPrice(plan, period);
  if (baseAmount === null) {
    return {
      baseAmount: null,
      registrationFee: null,
      totalAmount: null,
      renewalRequiresConfirmation: isExistingMember && plan.renewalRegistrationPolicy !== 'waived_verified',
    };
  }

  if (!isExistingMember) {
    return {
      baseAmount,
      registrationFee: plan.registrationFee,
      totalAmount: baseAmount + plan.registrationFee,
      renewalRequiresConfirmation: false,
    };
  }

  if (plan.renewalRegistrationPolicy === 'waived_verified') {
    return {
      baseAmount,
      registrationFee: 0,
      totalAmount: baseAmount,
      renewalRequiresConfirmation: false,
    };
  }

  // Classes / Wellness renewal: do not assume zero fee without reception confirmation
  return {
    baseAmount,
    registrationFee: null,
    totalAmount: null,
    renewalRequiresConfirmation: true,
  };
}

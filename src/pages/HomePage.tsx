import React from 'react';
import { localizePath } from '../config/routes';
import { BookingContext, Lang } from '../types';
import { SEOHead } from '../components/shared/SEOHead';
import { HeroSection } from '../components/HeroSection';
import { HomeIntroSection } from '../components/home/HomeIntroSection';
import { ServicesPreviewSection } from '../components/home/ServicesPreviewSection';
import { ExperienceSection } from '../components/home/ExperienceSection';
import { ClassScheduleSection } from '../components/home/ClassScheduleSection';
import { MembershipPricingSection } from '../components/home/MembershipPricingSection';
import { GalleryPreviewSection } from '../components/home/GalleryPreviewSection';
import { EventsPreviewSection } from '../components/home/EventsPreviewSection';
import { FAQAccordion } from '../components/home/FAQAccordion';
import { FinalCtaBanner } from '../components/home/FinalCtaBanner';

interface HomePageProps {
  lang: Lang;
  onOpenBooking: (ctx: BookingContext) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ lang, onOpenBooking }) => {
  return (
    <>
      <SEOHead routeKey="home" path={localizePath('/', lang)} lang={lang} />

      <HeroSection
        lang={lang}
        onBookVisit={() => onOpenBooking({ type: 'visite' })}
      />

      <HomeIntroSection lang={lang} />

      <ServicesPreviewSection lang={lang} />

      <ExperienceSection
        lang={lang}
        onBookVisit={() => onOpenBooking({ type: 'visite' })}
      />

      <ClassScheduleSection
        lang={lang}
        onBookClass={(label) =>
          onOpenBooking({ type: 'fitness', presetLabel: label })
        }
      />

      <MembershipPricingSection
        lang={lang}
        onSubscribePlan={({ planId, billingPeriod, isExistingMember, totalEstimateFcfa }) =>
          onOpenBooking({
            type: 'abonnement',
            planId,
            billingPeriod,
            isExistingMember,
            totalEstimateFcfa,
          })
        }
      />

      <GalleryPreviewSection lang={lang} />

      <EventsPreviewSection lang={lang} />

      <FAQAccordion lang={lang} />

      <FinalCtaBanner
        lang={lang}
        onBecomeMember={() => onOpenBooking({ type: 'abonnement' })}
        onBookVisit={() => onOpenBooking({ type: 'visite' })}
      />
    </>
  );
};
